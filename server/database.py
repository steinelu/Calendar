import click

from sqlalchemy import create_engine, ForeignKey, select
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, Session

from pprint import pprint

class Base(DeclarativeBase):
    def to_dict(self):
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}
    

class Entry(Base):
    __tablename__ = "ENTRY"
    ID: Mapped[int] = mapped_column(primary_key=True)
    CAL_ID: Mapped[int] = mapped_column(ForeignKey("CALENDAR.ID"))
    DATE: Mapped[str]
    TIME: Mapped[str|None] = mapped_column(nullable=True)
    DATE_END: Mapped[int|None] = mapped_column(nullable=True)
    CONTENT: Mapped[str]
    #repeat: Mapped[int|None] = mapped_column(ForeignKey("repetition.rep_id"))
    VERSION: Mapped[int]

    

class Calendar(Base):
    __tablename__ = "CALENDAR"
    ID: Mapped[int] = mapped_column(primary_key=True)
    USER_ID: Mapped[int] = mapped_column(ForeignKey("USER.ID"))
    NAME: Mapped[str]
    

class User(Base):
    # Authorization: ApiKey abc123xyz 
    __tablename__ = "USER"
    ID: Mapped[int] = mapped_column(primary_key=True)
    NAME: Mapped[str]
    API_KEY: Mapped[str]


class Database:
    def __init__(self, file):
        self.engine = create_engine(f"sqlite:///{file}", echo=True)
        Base.metadata.create_all(self.engine)


    def reset(self):
        Base.metadata.drop_all(self.engine)
        Base.metadata.create_all(self.engine)


    def query_user_by_api_key(self, api_key):
        with Session(self.engine) as session:
            stmt = select(User).where(User.API_KEY==api_key)
            user = session.scalars(stmt).one_or_none()
            return user
            #return session.query(User).filter_by(API_KEY=api_key)
        

    def query_since_version(self, user, calendar, version):
        with Session(self.engine) as session:
            stmt = select(Calendar).where(Calendar.ID == calendar)\
                                   .where(User.ID == user)
            cal = session.scalars(stmt).one_or_none()

            stmt = select(Entry).where(Entry.CAL_ID == cal.ID)\
                                .where(Entry.VERSION >= version)
            entries = session.scalars(stmt).all()
            return entries
        

    def make_entry(self, id, cal_id, date, time, date_end, content, version):
        return Entry(ID=id, CAL_ID=cal_id, DATE=date, TIME=time, DATE_ENd=date_end, CONTENT=content, VERSION=version)


    def insert_entry(self, entry):
        with Session(self.engine) as session:
            session.add(entry)


@click.group()
@click.pass_context
def cli(ctx):
    pass


@cli.command()
@click.option("--reset", "-R", "reset", is_flag=True)
def run(reset):

    db = Database("mydb.sqlite")
    if reset:
        db.reset()

    #db.run()


def populate(db):
    with Session(db.engine) as session:
        session.add(User(ID=0, NAME="testuser", API_KEY="testkey"))
        session.add(User(ID=1, NAME="lukas", API_KEY="01234"))

        session.add(Calendar(ID=0, USER_ID=0, NAME="first-cal"))
        session.add(Calendar(ID=1, USER_ID=0, NAME="second-cal"))

        session.add(Entry(ID=0, CAL_ID=0, DATE="2026-04-10", TIME="10:00", DATE_END=None, CONTENT="Deadline", VERSION=0))
        session.add(Entry(ID=1, CAL_ID=0, DATE="2026-04-11", TIME=None, DATE_END="2026-04-19", CONTENT="Urlaub", VERSION=0))
        session.add(Entry(ID=2, CAL_ID=0, DATE="2026-04-14", TIME="12:00", DATE_END=None, CONTENT="ToDo", VERSION=1))
        session.add(Entry(ID=3, CAL_ID=0, DATE="2026-04-14", TIME="12:00", DATE_END=None, CONTENT="ToDo", VERSION=0))
    
        session.commit()


@cli.command()
def test():
    db = Database(":memory:")
    
    populate(db)

    user = db.query_user_by_api_key("testkey")
    entries = db.query_since_version(user.ID, 0, 0)
    print()
    pprint([entry.to_dict() for entry in entries])
    #assert len(entries) == 4

    entries = db.query_since_version(user.ID, 0, 1)

    print()
    pprint([entry.to_dict() for entry in entries])
    #assert len(entries) == 1 #, len(entries))

    entries = db.query_since_version(user.ID, 0, 2)
    #assert len(entries) == 0 #, len(entries))
    print()
    pprint([entry.to_dict() for entry in entries])



if __name__ == "__main__":
    cli()
    
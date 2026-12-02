import database, rest_api

import click


@click.group()
@click.pass_context
def cli(ctx):
    ctx.obj = {}


@cli.command()
@click.option("--address", "-a", default="localhost")
@click.option("--port", "-p", default=5000)
@click.option("--file", "-f", default="mydb.sqlite", help="path to db file to use")
@click.option("--reset", "-R", is_flag=True)
def run(address, port, file, reset):
    db = database.Database(file)

    if reset:
        db.reset()
    #print(rest_api.app)
    rest_api.app.run(host=address, port=port)


if __name__ == "__main__":
    cli()
"""Base común de todos los modelos."""

from pydantic import BaseModel, ConfigDict


class Strict(BaseModel):
    # extra="forbid": un campo inventado, por la IA o por error, se rechaza.
    # frozen=True: una vez creado, no se puede cambiar el valor de sus campos.
    model_config = ConfigDict(extra="forbid", frozen=True)

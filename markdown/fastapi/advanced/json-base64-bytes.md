<!-- 원문: https://fastapi.tiangolo.com/advanced/json-base64-bytes/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 바이트를 Base64로 포함하는 JSON { #json-with-bytes-as-base64 }

애플리케이션에서 JSON 데이터를 주고받아야 하지만 그 안에 바이너리 데이터를 포함해야 한다면, base64로 인코딩해서 포함할 수 있습니다.

## Base64와 파일 { #base64-vs-files }

바이너리 데이터 업로드에는 [요청 파일](../tutorial/request-files.md)을, 바이너리 데이터 전송에는 [커스텀 응답 - FileResponse](custom-response.md#fileresponse)를 사용할 수 있는지 먼저 고려하세요. JSON으로 인코딩하는 대신 말입니다.

JSON은 UTF-8로 인코딩된 문자열만 포함할 수 있으므로, 원시 바이트를 그대로 담을 수 없습니다.

Base64는 바이너리 데이터를 문자열로 인코딩할 수 있지만, 이를 위해 원래의 바이너리 데이터보다 더 많은 문자 수를 사용해야 하므로 일반적인 파일 전송보다 비효율적일 수 있습니다.

반드시 JSON 안에 바이너리 데이터를 포함해야 하고, 파일을 사용할 수 없을 때만 base64를 사용하세요.

## Pydantic `bytes` { #pydantic-bytes }

`bytes` 필드를 가진 Pydantic 모델을 선언하고, 모델 설정에서 `val_json_bytes`를 사용하도록 지정하면 입력 JSON 데이터를 base64로 “검증”하도록 할 수 있습니다. 이 검증 과정의 일부로 base64 문자열을 바이트로 디코딩합니다.

```python hl_lines="9"
from fastapi import FastAPI
from pydantic import BaseModel


class DataInput(BaseModel):
    description: str
    data: bytes

    model_config = {"val_json_bytes": "base64"}

# Code here omitted 👈

app = FastAPI()


@app.post("/data")
def post_data(body: DataInput):
    content = body.data.decode("utf-8")
    return {"description": body.description, "content": content}

# Code below omitted 👇
```


??? note "👀 전체 파일 미리보기"


    ```python hl_lines="9"
    from fastapi import FastAPI
    from pydantic import BaseModel


    class DataInput(BaseModel):
        description: str
        data: bytes

        model_config = {"val_json_bytes": "base64"}


    class DataOutput(BaseModel):
        description: str
        data: bytes

        model_config = {"ser_json_bytes": "base64"}


    class DataInputOutput(BaseModel):
        description: str
        data: bytes

        model_config = {
            "val_json_bytes": "base64",
            "ser_json_bytes": "base64",
        }


    app = FastAPI()


    @app.post("/data")
    def post_data(body: DataInput):
        content = body.data.decode("utf-8")
        return {"description": body.description, "content": content}


    @app.get("/data")
    def get_data() -> DataOutput:
        data = "hello".encode("utf-8")
        return DataOutput(description="A plumbus", data=data)


    @app.post("/data-in-out")
    def post_data_in_out(body: DataInputOutput) -> DataInputOutput:
        return body
    ```




`/docs`를 확인하면 `data` 필드가 base64로 인코딩된 bytes를 기대한다고 표시됩니다:

<div class="screenshot">
<img src="../../../fastapi/img/tutorial/json-base64-bytes/image01.png.webp">
</div>

아래와 같은 요청을 보낼 수 있습니다:

```json
{
    "description": "Some data",
    "data": "aGVsbG8="
}
```


!!! tip "팁"


    `aGVsbG8=`는 `hello`의 base64 인코딩입니다.



그러면 Pydantic이 base64 문자열을 디코딩하여 모델의 `data` 필드에 원래 바이트를 제공합니다.

다음과 같은 응답을 받게 됩니다:

```json
{
  "description": "Some data",
  "content": "hello"
}
```

## 출력 데이터용 Pydantic `bytes` { #pydantic-bytes-for-output-data }

출력 데이터에도 모델 설정에서 `ser_json_bytes`와 함께 `bytes` 필드를 사용할 수 있습니다. 그러면 Pydantic이 JSON 응답을 생성할 때 바이트를 base64로 “직렬화”합니다.

```python hl_lines="10"
from fastapi import FastAPI
from pydantic import BaseModel

# Code here omitted 👈

class DataOutput(BaseModel):
    description: str
    data: bytes

    model_config = {"ser_json_bytes": "base64"}

# Code here omitted 👈

app = FastAPI()

# Code here omitted 👈

@app.get("/data")
def get_data() -> DataOutput:
    data = "hello".encode("utf-8")
    return DataOutput(description="A plumbus", data=data)

# Code below omitted 👇
```


??? note "👀 전체 파일 미리보기"


    ```python hl_lines="16"
    from fastapi import FastAPI
    from pydantic import BaseModel


    class DataInput(BaseModel):
        description: str
        data: bytes

        model_config = {"val_json_bytes": "base64"}


    class DataOutput(BaseModel):
        description: str
        data: bytes

        model_config = {"ser_json_bytes": "base64"}


    class DataInputOutput(BaseModel):
        description: str
        data: bytes

        model_config = {
            "val_json_bytes": "base64",
            "ser_json_bytes": "base64",
        }


    app = FastAPI()


    @app.post("/data")
    def post_data(body: DataInput):
        content = body.data.decode("utf-8")
        return {"description": body.description, "content": content}


    @app.get("/data")
    def get_data() -> DataOutput:
        data = "hello".encode("utf-8")
        return DataOutput(description="A plumbus", data=data)


    @app.post("/data-in-out")
    def post_data_in_out(body: DataInputOutput) -> DataInputOutput:
        return body
    ```




## 입력과 출력 데이터용 Pydantic `bytes` { #pydantic-bytes-for-input-and-output-data }

물론, 동일한 모델을 사용해 JSON 데이터를 받을 때는 `val_json_bytes`로 입력을 “검증”하고, JSON 데이터를 보낼 때는 `ser_json_bytes`로 출력을 “직렬화”하도록 base64를 모두 처리하게 구성할 수 있습니다.

```python hl_lines="10-13"
from fastapi import FastAPI
from pydantic import BaseModel

# Code here omitted 👈

class DataInputOutput(BaseModel):
    description: str
    data: bytes

    model_config = {
        "val_json_bytes": "base64",
        "ser_json_bytes": "base64",
    }

# Code here omitted 👈

app = FastAPI()

# Code here omitted 👈

@app.post("/data-in-out")
def post_data_in_out(body: DataInputOutput) -> DataInputOutput:
    return body
```


??? note "👀 전체 파일 미리보기"


    ```python hl_lines="23-26"
    from fastapi import FastAPI
    from pydantic import BaseModel


    class DataInput(BaseModel):
        description: str
        data: bytes

        model_config = {"val_json_bytes": "base64"}


    class DataOutput(BaseModel):
        description: str
        data: bytes

        model_config = {"ser_json_bytes": "base64"}


    class DataInputOutput(BaseModel):
        description: str
        data: bytes

        model_config = {
            "val_json_bytes": "base64",
            "ser_json_bytes": "base64",
        }


    app = FastAPI()


    @app.post("/data")
    def post_data(body: DataInput):
        content = body.data.decode("utf-8")
        return {"description": body.description, "content": content}


    @app.get("/data")
    def get_data() -> DataOutput:
        data = "hello".encode("utf-8")
        return DataOutput(description="A plumbus", data=data)


    @app.post("/data-in-out")
    def post_data_in_out(body: DataInputOutput) -> DataInputOutput:
        return body
    ```




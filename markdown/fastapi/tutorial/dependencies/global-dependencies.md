<!-- 원문: https://fastapi.tiangolo.com/tutorial/dependencies/global-dependencies/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 전역 의존성 { #global-dependencies }

몇몇 유형의 애플리케이션에서는 애플리케이션 전체에 의존성을 추가하고 싶을 수 있습니다.

[*경로 처리 데코레이터*에 `dependencies` 추가하기](dependencies-in-path-operation-decorators.md)와 유사한 방법으로 `FastAPI` 애플리케이션에 그것들을 추가할 수 있습니다.

그런 경우에, 애플리케이션의 모든 *경로 처리*에 적용될 것입니다:

```python hl_lines="17"
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException


async def verify_token(x_token: Annotated[str, Header()]):
    if x_token != "fake-super-secret-token":
        raise HTTPException(status_code=400, detail="X-Token header invalid")


async def verify_key(x_key: Annotated[str, Header()]):
    if x_key != "fake-super-secret-key":
        raise HTTPException(status_code=400, detail="X-Key header invalid")
    return x_key


app = FastAPI(dependencies=[Depends(verify_token), Depends(verify_key)])


@app.get("/items/")
async def read_items():
    return [{"item": "Portal Gun"}, {"item": "Plumbus"}]


@app.get("/users/")
async def read_users():
    return [{"username": "Rick"}, {"username": "Morty"}]
```


??? note "🤓 다른 버전 및 변형"



    === "non-Annotated"



        !!! tip


            가능하면 `Annotated` 버전을 사용하세요.



        ```python
        from fastapi import Depends, FastAPI, Header, HTTPException


        async def verify_token(x_token: str = Header()):
            if x_token != "fake-super-secret-token":
                raise HTTPException(status_code=400, detail="X-Token header invalid")


        async def verify_key(x_key: str = Header()):
            if x_key != "fake-super-secret-key":
                raise HTTPException(status_code=400, detail="X-Key header invalid")
            return x_key


        app = FastAPI(dependencies=[Depends(verify_token), Depends(verify_key)])


        @app.get("/items/")
        async def read_items():
            return [{"item": "Portal Gun"}, {"item": "Plumbus"}]


        @app.get("/users/")
        async def read_users():
            return [{"username": "Rick"}, {"username": "Morty"}]
        ```





그리고 [*경로 처리 데코레이터*에 `dependencies` 추가하기](dependencies-in-path-operation-decorators.md) 섹션의 모든 아이디어는 여전히 적용되지만, 이 경우에는 애플리케이션의 모든 *경로 처리*에 적용됩니다.

## *경로 처리* 그룹에 대한 의존성 { #dependencies-for-groups-of-path-operations }

나중에 여러 파일을 포함할 수도 있는 더 큰 애플리케이션을 구조화하는 법([더 큰 애플리케이션 - 여러 파일들](../bigger-applications.md))을 읽을 때, *경로 처리* 그룹에 대한 단일 `dependencies` 매개변수를 선언하는 법을 배우게 될 것입니다.

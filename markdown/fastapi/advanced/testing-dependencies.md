<!-- 원문: https://fastapi.tiangolo.com/advanced/testing-dependencies/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 오버라이드로 의존성 테스트하기 { #testing-dependencies-with-overrides }

## 테스트 중 의존성 오버라이드하기 { #overriding-dependencies-during-testing }

테스트를 진행하다 보면 테스트 중에 의존성을 오버라이드해야 하는 경우가 있습니다.

원래 의존성을 실행하고 싶지 않을 수도 있습니다(또는 그 의존성이 가지고 있는 하위 의존성까지도 실행되지 않길 원할 수 있습니다).

대신, 테스트 동안(특정 테스트에서만) 사용될 다른 의존성을 제공하고, 원래 의존성이 사용되던 곳에서 사용할 수 있는 값을 제공하기를 원할 수 있습니다.

### 사용 사례: 외부 서비스 { #use-cases-external-service }

예를 들어, 외부 인증 제공자를 호출해야 하는 경우를 생각해봅시다.

토큰을 보내면 인증된 사용자를 반환합니다.

제공자는 요청당 요금을 부과할 수 있으며, 테스트를 위해 고정된 모의 사용자가 있는 경우보다 호출하는 데 시간이 더 걸릴 수 있습니다.

외부 제공자를 한 번만 테스트하고 싶을 수도 있지만 테스트를 실행할 때마다 반드시 호출할 필요는 없습니다.

이 경우 해당 공급자를 호출하는 의존성을 오버라이드하고 테스트에 대해서만 모의 사용자를 반환하는 사용자 지정 의존성을 사용할 수 있습니다.

### `app.dependency_overrides` 속성 사용하기 { #use-the-app-dependency-overrides-attribute }

이런 경우를 위해 **FastAPI** 애플리케이션에는 `app.dependency_overrides`라는 속성이 있습니다. 이는 간단한 `dict`입니다.

테스트를 위해 의존성을 오버라이드하려면, 원래 의존성(함수)을 키로 설정하고 오버라이드할 의존성(다른 함수)을 값으로 설정합니다.

그럼 **FastAPI**는 원래 의존성 대신 오버라이드된 의존성을 호출합니다.

```python hl_lines="26-27 30"
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

app = FastAPI()


async def common_parameters(q: str | None = None, skip: int = 0, limit: int = 100):
    return {"q": q, "skip": skip, "limit": limit}


@app.get("/items/")
async def read_items(commons: Annotated[dict, Depends(common_parameters)]):
    return {"message": "Hello Items!", "params": commons}


@app.get("/users/")
async def read_users(commons: Annotated[dict, Depends(common_parameters)]):
    return {"message": "Hello Users!", "params": commons}


client = TestClient(app)


async def override_dependency(q: str | None = None):
    return {"q": q, "skip": 5, "limit": 10}


app.dependency_overrides[common_parameters] = override_dependency


def test_override_in_items():
    response = client.get("/items/")
    assert response.status_code == 200
    assert response.json() == {
        "message": "Hello Items!",
        "params": {"q": None, "skip": 5, "limit": 10},
    }


def test_override_in_items_with_q():
    response = client.get("/items/?q=foo")
    assert response.status_code == 200
    assert response.json() == {
        "message": "Hello Items!",
        "params": {"q": "foo", "skip": 5, "limit": 10},
    }


def test_override_in_items_with_params():
    response = client.get("/items/?q=foo&skip=100&limit=200")
    assert response.status_code == 200
    assert response.json() == {
        "message": "Hello Items!",
        "params": {"q": "foo", "skip": 5, "limit": 10},
    }
```


??? note "🤓 다른 버전 및 변형"



    === "non-Annotated"



        !!! tip


            가능하면 `Annotated` 버전을 사용하세요.



        ```python
        from fastapi import Depends, FastAPI
        from fastapi.testclient import TestClient

        app = FastAPI()


        async def common_parameters(q: str | None = None, skip: int = 0, limit: int = 100):
            return {"q": q, "skip": skip, "limit": limit}


        @app.get("/items/")
        async def read_items(commons: dict = Depends(common_parameters)):
            return {"message": "Hello Items!", "params": commons}


        @app.get("/users/")
        async def read_users(commons: dict = Depends(common_parameters)):
            return {"message": "Hello Users!", "params": commons}


        client = TestClient(app)


        async def override_dependency(q: str | None = None):
            return {"q": q, "skip": 5, "limit": 10}


        app.dependency_overrides[common_parameters] = override_dependency


        def test_override_in_items():
            response = client.get("/items/")
            assert response.status_code == 200
            assert response.json() == {
                "message": "Hello Items!",
                "params": {"q": None, "skip": 5, "limit": 10},
            }


        def test_override_in_items_with_q():
            response = client.get("/items/?q=foo")
            assert response.status_code == 200
            assert response.json() == {
                "message": "Hello Items!",
                "params": {"q": "foo", "skip": 5, "limit": 10},
            }


        def test_override_in_items_with_params():
            response = client.get("/items/?q=foo&skip=100&limit=200")
            assert response.status_code == 200
            assert response.json() == {
                "message": "Hello Items!",
                "params": {"q": "foo", "skip": 5, "limit": 10},
            }
        ```






!!! tip "팁"


    **FastAPI** 애플리케이션 어디에서든 사용된 의존성에 대해 오버라이드를 설정할 수 있습니다.

    원래 의존성은 *경로 처리 함수*, *경로 처리 데코레이터*(반환값을 사용하지 않는 경우), `.include_router()` 호출 등에서 사용될 수 있습니다.

    FastAPI는 여전히 이를 오버라이드할 수 있습니다.



그런 다음, `app.dependency_overrides`를 빈 `dict`로 설정하여 오버라이드를 재설정(제거)할 수 있습니다:

```Python
app.dependency_overrides = {}
```


!!! tip "팁"


    특정 테스트에서만 의존성을 오버라이드하고 싶다면, 테스트 시작 시(테스트 함수 내부) 오버라이드를 설정하고 테스트 종료 시(테스트 함수 끝부분) 재설정하면 됩니다.



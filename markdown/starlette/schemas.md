<!-- 원문: https://starlette.dev/schemas/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

Starlette은 널리 쓰이는 [OpenAPI 명세][openapi] (이전 명칭은 "Swagger")와 같은
API 스키마 생성을 지원합니다.

스키마 생성은 `app.routes`를 통해 애플리케이션의 라우트를 검사하고,
엔드포인트의 독스트링이나 그 밖의 어트리뷰트를 사용해 완전한 API 스키마를
결정하는 방식으로 동작합니다.

Starlette은 특정 스키마 생성 도구나 검증 도구에 묶여 있지 않지만,
독스트링을 기반으로 OpenAPI 스키마를 생성하는 간단한 구현을
포함하고 있습니다.

```python
from starlette.applications import Starlette
from starlette.routing import Route
from starlette.schemas import SchemaGenerator


schemas = SchemaGenerator(
    {"openapi": "3.0.0", "info": {"title": "Example API", "version": "1.0"}}
)

def list_users(request):
    """
    responses:
      200:
        description: A list of users.
        examples:
          [{"username": "tom"}, {"username": "lucy"}]
    """
    raise NotImplementedError()


def create_user(request):
    """
    responses:
      200:
        description: A user.
        examples:
          {"username": "tom"}
    """
    raise NotImplementedError()


def openapi_schema(request):
    return schemas.OpenAPIResponse(request=request)


routes = [
    Route("/users", endpoint=list_users, methods=["GET"]),
    Route("/users", endpoint=create_user, methods=["POST"]),
    Route("/schema", endpoint=openapi_schema, include_in_schema=False)
]

app = Starlette(routes=routes)
```

이제 "/schema" 엔드포인트에서 OpenAPI 스키마에 접근할 수 있습니다.

`.get_schema(routes)`로 API 스키마를 직접 생성할 수 있습니다.

```python
schema = schemas.get_schema(routes=app.routes)
assert schema == {
    "openapi": "3.0.0",
    "info": {"title": "Example API", "version": "1.0"},
    "paths": {
        "/users": {
            "get": {
                "responses": {
                    200: {
                        "description": "A list of users.",
                        "examples": [{"username": "tom"}, {"username": "lucy"}],
                    }
                }
            },
            "post": {
                "responses": {
                    200: {"description": "A user.", "examples": {"username": "tom"}}
                }
            },
        },
    },
}
```

API 문서 생성과 같은 도구를 사용할 수 있도록 API 스키마를 출력하고
싶을 수도 있습니다.

```python
if __name__ == '__main__':
    assert sys.argv[-1] in ("run", "schema"), "Usage: example.py [run|schema]"

    if sys.argv[-1] == "run":
        uvicorn.run("example:app", host='0.0.0.0', port=8000)
    elif sys.argv[-1] == "schema":
        schema = schemas.get_schema(routes=app.routes)
        print(yaml.dump(schema, default_flow_style=False))
```

### 서드파티 패키지

#### [starlette-apispec][starlette-apispec]

일부 객체 직렬화 라이브러리를 지원하는, Starlette용 간편한 APISpec 통합.

[openapi]: https://github.com/OAI/OpenAPI-Specification
[starlette-apispec]: https://github.com/Woile/starlette-apispec

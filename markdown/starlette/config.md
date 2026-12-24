<!-- 원문: https://starlette.dev/config/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

Starlette은 [twelve-factor 패턴][twelve-factor]에 따라
설정과 코드를 엄격하게 분리할 것을 권장합니다.

설정은 환경 변수나, 소스 관리에 커밋하지 않는 `.env` 파일에
저장해야 합니다.

```python title="main.py"
from sqlalchemy import create_engine
from starlette.applications import Starlette
from starlette.config import Config
from starlette.datastructures import CommaSeparatedStrings, Secret

# Config will be read from environment variables and/or ".env" files.
config = Config(".env")

DEBUG = config('DEBUG', cast=bool, default=False)
DATABASE_URL = config('DATABASE_URL')
SECRET_KEY = config('SECRET_KEY', cast=Secret)
ALLOWED_HOSTS = config('ALLOWED_HOSTS', cast=CommaSeparatedStrings)

app = Starlette(debug=DEBUG)
engine = create_engine(DATABASE_URL)
...
```

```shell title=".env"
# Don't commit this to source control.
# Eg. Include ".env" in your `.gitignore` file.
DEBUG=True
DATABASE_URL=postgresql://user:password@localhost:5432/database
SECRET_KEY=43n080musdfjt54t-09sdgr
ALLOWED_HOSTS=127.0.0.1, localhost
```

## 설정 우선순위

설정 값을 읽는 순서는 다음과 같습니다.

* 환경 변수.
* `.env` 파일.
* `config`에 지정된 기본값.

이 중 어느 것과도 일치하지 않으면 `config(...)`는 오류를 발생시킵니다.

## 비밀 값

민감한 키에는 `Secret` 클래스가 유용합니다. 담고 있는 값이 트레이스백이나
그 밖의 코드 인트로스펙션으로 유출될 수 있는 상황을 최소화하는 데
도움이 되기 때문입니다.

`Secret` 인스턴스의 값을 얻으려면 명시적으로 문자열로 변환해야 합니다.
값을 실제로 사용하는 시점에만 이렇게 하세요.

```python
>>> from myproject import settings
>>> settings.SECRET_KEY
Secret('**********')
>>> str(settings.SECRET_KEY)
'98n349$%8b8-7yjn0n8y93T$23r'
```

!!! tip

    `databases` 패키지의 `DatabaseURL`을
    [여기](https://github.com/encode/databases/blob/ab5eb718a78a27afe18775754e9c0fa2ad9cd211/databases/core.py#L420)에서 가져와
    데이터베이스 URL을 저장하면 로그에 유출되는 것을 피할 수 있습니다.

## CommaSeparatedStrings

하나의 설정 키에 여러 값을 담을 때는 `CommaSeparatedStrings` 타입이
유용합니다.

```python
>>> from myproject import settings
>>> print(settings.ALLOWED_HOSTS)
CommaSeparatedStrings(['127.0.0.1', 'localhost'])
>>> print(list(settings.ALLOWED_HOSTS))
['127.0.0.1', 'localhost']
>>> print(len(settings.ALLOWED_HOSTS))
2
>>> print(settings.ALLOWED_HOSTS[0])
'127.0.0.1'
```

## 환경을 읽거나 수정하기

환경 변수를 프로그래밍 방식으로 읽거나 수정하고 싶은 경우가 있습니다.
이는 환경의 특정 키를 재정의하고 싶을 수 있는 테스트에서
특히 유용합니다.

`os.environ`에서 읽거나 쓰는 대신 Starlette의 `environ` 인스턴스를
사용해야 합니다. 이 인스턴스는 표준 `os.environ`에 대한 매핑으로,
설정에서 이미 읽은 *이후에* 환경 변수가 설정되면
오류를 발생시켜 추가로 보호해 줍니다.

`pytest`를 사용한다면 `tests/conftest.py`에서 초기 환경을
설정할 수 있습니다.

```python title="tests/conftest.py"
from starlette.config import environ

environ['DEBUG'] = 'TRUE'
```

## 접두사가 있는 환경 변수 읽기

`env_prefix` 인수를 설정하면 환경 변수에 네임스페이스를 지정할 수 있습니다.

```python title="myproject/settings.py"
import os

from starlette.config import Config

os.environ['APP_DEBUG'] = 'yes'
os.environ['ENVIRONMENT'] = 'dev'

config = Config(env_prefix='APP_')

DEBUG = config('DEBUG') # lookups APP_DEBUG, returns "yes"
ENVIRONMENT = config('ENVIRONMENT') # lookups APP_ENVIRONMENT, raises KeyError as variable is not defined
```

## 환경 파일의 사용자 정의 인코딩

기본적으로 Starlette은 UTF-8 인코딩으로 환경 파일을 읽습니다.
`encoding` 인수를 설정하여 다른 인코딩을 지정할 수 있습니다.

```python title="myproject/settings.py"
from starlette.config import Config

# Using custom encoding for .env file
config = Config(".env", encoding="latin-1")
```

## 전체 예제

대규모 애플리케이션의 구조를 잡는 일은 복잡할 수 있습니다. 설정과 코드의 적절한 분리,
테스트 중의 데이터베이스 격리, 테스트용과 프로덕션용 데이터베이스의 분리 등이
필요합니다.

여기서는 애플리케이션의 구조를 잡기 시작하는 방법을 보여 주는
전체 예제를 살펴보겠습니다.

먼저 설정, 데이터베이스 테이블 정의, 애플리케이션 로직을
서로 분리해 두겠습니다.

```python title="myproject/settings.py"
from starlette.config import Config
from starlette.datastructures import Secret

config = Config(".env")

DEBUG = config('DEBUG', cast=bool, default=False)
SECRET_KEY = config('SECRET_KEY', cast=Secret)

DATABASE_URL = config('DATABASE_URL')
```

```python title="myproject/tables.py"
import sqlalchemy

# Database table definitions.
metadata = sqlalchemy.MetaData()

organisations = sqlalchemy.Table(
    ...
)
```

```python title="myproject/app.py"
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.sessions import SessionMiddleware
from starlette.routing import Route

from myproject import settings


async def homepage(request):
    ...

routes = [
    Route("/", endpoint=homepage)
]

middleware = [
    Middleware(
        SessionMiddleware,
        secret_key=settings.SECRET_KEY,
    )
]

app = Starlette(debug=settings.DEBUG, routes=routes, middleware=middleware)
```

이제 테스트 설정을 다루어 보겠습니다.
테스트 스위트를 실행할 때마다 새 테스트 데이터베이스를 만들고,
테스트가 끝나면 삭제하려고 합니다. 또한 다음을 보장하고자 합니다.

```python title="tests/conftest.py"
from starlette.config import environ
from starlette.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy_utils import create_database, database_exists, drop_database

# This line would raise an error if we use it after 'settings' has been imported.
environ['DEBUG'] = 'TRUE'

from myproject import settings
from myproject.app import app
from myproject.tables import metadata


@pytest.fixture(autouse=True, scope="session")
def setup_test_database():
    """
    Create a clean test database every time the tests are run.
    """
    url = settings.DATABASE_URL
    engine = create_engine(url)
    assert not database_exists(url), 'Test database already exists. Aborting tests.'
    create_database(url)             # Create the test database.
    metadata.create_all(engine)      # Create the tables.
    yield                            # Run the tests.
    drop_database(url)               # Drop the test database.


@pytest.fixture()
def client():
    """
    Make a 'client' fixture available to test cases.
    """
    # Our fixture is created within a context manager. This ensures that
    # application lifespan runs for every test case.
    with TestClient(app) as test_client:
        yield test_client
```

[twelve-factor]: https://12factor.net/config

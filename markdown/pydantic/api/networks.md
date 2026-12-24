<!-- 원문: https://docs.pydantic.dev/2.14/api/networks/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 네트워크 타입

<a id="pydantic.networks"></a>

networks 모듈은 네트워크와 관련된 일반적인 필드를 위한 타입을 담고 있습니다.

!!! version "버전 v2.12에서 추가"
    기본적으로 URL 타입을 검증할 때 경로가 없으면 끝에 슬래시가 추가됩니다.

    ```python
    from pydantic import AnyUrl, BaseModel

    class Model(BaseModel):
        url: AnyUrl

    m = Model(url='https://example.com')
    print(m.url)
    #> https://example.com/
    ```

    [`url_preserve_empty_path`](config.md#pydantic.config.ConfigDict.url_preserve_empty_path) 구성 옵션을 사용하여 이 동작을 제어할 수 있습니다.

    ```python
    from pydantic import AnyUrl, BaseModel, ConfigDict

    class Model(BaseModel):
        model_config = ConfigDict(url_preserve_empty_path=True)

        url: AnyUrl

    m = Model(url='https://example.com')
    print(m.url)
    #> https://example.com
    ```

## `MAX_EMAIL_LENGTH` {#pydantic.networks.MAX_EMAIL_LENGTH}

`module-attribute`

```python
MAX_EMAIL_LENGTH = 2048
```

이메일의 최대 길이입니다. 다소 임의적이지만 대부분의 구현에서 허용하는 길이에 비해 매우 넉넉한 숫자입니다.

## `UrlConstraints` {#pydantic.networks.UrlConstraints}

`dataclass`

```python
UrlConstraints(
    max_length: int | None = None,
    allowed_schemes: list[str] | None = None,
    host_required: bool | None = None,
    default_host: str | None = None,
    default_port: int | None = None,
    default_path: str | None = None,
    preserve_empty_path: bool | None = None,
)
```

URL 제약 조건입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `max_length` | `int \| None` | url의 최대 길이입니다. 기본값은 `None`입니다. |
| `allowed_schemes` | `list[str] \| None` | 허용되는 스킴입니다. 기본값은 `None`입니다. |
| `host_required` | `bool \| None` | 호스트가 필수인지 여부입니다. 기본값은 `None`입니다. |
| `default_host` | `str \| None` | 기본 호스트입니다. 기본값은 `None`입니다. |
| `default_port` | `int \| None` | 기본 포트입니다. 기본값은 `None`입니다. |
| `default_path` | `str \| None` | 기본 경로입니다. 기본값은 `None`입니다. |
| `preserve_empty_path` | `bool \| None` | 빈 URL 경로를 유지할지 여부입니다. 기본값은 `None`입니다. |

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py)

### `defined_constraints` {#pydantic.networks.UrlConstraints.defined_constraints}

`property`

```python
defined_constraints: dict[str, Any]
```

제약 조건과 None이 아닌 값의 키/값 매핑을 가져옵니다. 코어 스키마 업데이트에 사용됩니다.

## `AnyUrl` {#pydantic.networks.AnyUrl}

```python
AnyUrl(url: str | _CoreUrl | _BaseUrl)
```

기반 클래스: `_BaseUrl`

모든 URL의 기반 타입입니다.

* 모든 스킴 허용
* 최상위 도메인(TLD) 필수 아님
* 호스트 필수 아님

입력 URL이 `http://samuel:pass@example.com:8000/the/path/?query=here#fragment=is;this=bit`라고 할 때, 이 타입들은 다음 프로퍼티를 제공합니다.

- `scheme`: URL 스킴(`http`)이며 항상 설정됩니다.
- `host`: URL 호스트(`example.com`)입니다.
- `username`: 포함된 경우의 선택적 사용자 이름(`samuel`)입니다.
- `password`: 포함된 경우의 선택적 비밀번호(`pass`)입니다.
- `port`: 선택적 포트(`8000`)입니다.
- `path`: 선택적 경로(`/the/path/`)입니다.
- `query`: 선택적 URL 쿼리(예를 들어 `GET` 인수 또는 `query=here` 같은 "검색 문자열")입니다.
- `fragment`: 선택적 프래그먼트(`fragment=is;this=bit`)입니다.

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L162-L163)

## `AnyHttpUrl` {#pydantic.networks.AnyHttpUrl}

```python
AnyHttpUrl(url: str | _CoreUrl | _BaseUrl)
```

기반 클래스: `AnyUrl`

모든 http 또는 https URL을 허용하는 타입입니다.

* TLD 필수 아님
* 호스트 필수 아님

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L162-L163)

## `HttpUrl` {#pydantic.networks.HttpUrl}

```python
HttpUrl(url: str | _CoreUrl | _BaseUrl)
```

기반 클래스: `AnyUrl`

모든 http 또는 https URL을 허용하는 타입입니다.

* TLD 필수 아님
* 호스트 필수 아님
* 최대 길이 2083

```python
from pydantic import BaseModel, HttpUrl, ValidationError

class MyModel(BaseModel):
    url: HttpUrl

m = MyModel(url='http://www.example.com')  # (1)!
print(m.url)
#> http://www.example.com/

try:
    MyModel(url='ftp://invalid.url')
except ValidationError as e:
    print(e)
    '''
    1 validation error for MyModel
    url
      URL scheme should be 'http' or 'https' [type=url_scheme, input_value='ftp://invalid.url', input_type=str]
    '''

try:
    MyModel(url='not a url')
except ValidationError as e:
    print(e)
    '''
    1 validation error for MyModel
    url
      Input should be a valid URL, relative URL without a base [type=url_parsing, input_value='not a url', input_type=str]
    '''
```

1. 참고: mypy는 `m = MyModel(url=HttpUrl('http://www.example.com'))`을 선호하지만, 어쨌든 Pydantic이 문자열을 HttpUrl 인스턴스로 변환합니다.

"국제 도메인"(예: 호스트 또는 TLD에 비ASCII 문자가 포함된 URL)은 [퓨니코드](https://en.wikipedia.org/wiki/Punycode)로 인코딩됩니다(이것이 중요한 이유에 대한 좋은 설명은 [이 글](https://www.xudongz.com/blog/2017/idn-phishing/)을 참고하세요).

```python
from pydantic import BaseModel, HttpUrl

class MyModel(BaseModel):
    url: HttpUrl

m1 = MyModel(url='http://puny£code.com')
print(m1.url)
#> http://xn--punycode-eja.com/
m2 = MyModel(url='https://www.аррӏе.com/')
print(m2.url)
#> https://www.xn--80ak6aa92e.com/
m3 = MyModel(url='https://www.example.珠宝/')
print(m3.url)
#> https://www.example.xn--pbt977c/
```

!!! warning "호스트 이름의 밑줄"
    Pydantic에서는 TLD를 제외한 도메인의 모든 부분에 밑줄이 허용됩니다. 기술적으로는 잘못된 것일 수 있습니다. 이론상 호스트 이름에는 밑줄이 있을 수 없지만 하위 도메인에는 있을 수 있기 때문입니다.

    이를 설명하기 위해 다음 두 가지 경우를 생각해 보겠습니다.

    - `exam_ple.co.uk`: 호스트 이름이 `exam_ple`이며, 밑줄을 포함하므로 허용되지 않아야 합니다.
    - `foo_bar.example.com`은 호스트 이름이 `example`이며, 밑줄이 하위 도메인에 있으므로 허용되어야 합니다.

    전체 TLD 목록이 없으면 이 두 가지를 구별할 수 없습니다. 따라서 밑줄은 허용되지만, 원한다면 언제든지 검증기에서 추가 검증을 할 수 있습니다.

    또한 Chrome, Firefox, Safari 모두 현재 `http://exam_ple.com`을 URL로 허용하므로, 우리는 좋은(또는 적어도 큰) 무리에 속해 있는 셈입니다.

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L162-L163)

## `AnyWebsocketUrl` {#pydantic.networks.AnyWebsocketUrl}

```python
AnyWebsocketUrl(url: str | _CoreUrl | _BaseUrl)
```

기반 클래스: `AnyUrl`

모든 ws 또는 wss URL을 허용하는 타입입니다.

* TLD 필수 아님
* 호스트 필수 아님

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L162-L163)

## `WebsocketUrl` {#pydantic.networks.WebsocketUrl}

```python
WebsocketUrl(url: str | _CoreUrl | _BaseUrl)
```

기반 클래스: `AnyUrl`

모든 ws 또는 wss URL을 허용하는 타입입니다.

* TLD 필수 아님
* 호스트 필수 아님
* 최대 길이 2083

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L162-L163)

## `FileUrl` {#pydantic.networks.FileUrl}

```python
FileUrl(url: str | _CoreUrl | _BaseUrl)
```

기반 클래스: `AnyUrl`

모든 file URL을 허용하는 타입입니다.

* 호스트 필수 아님

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L162-L163)

## `FtpUrl` {#pydantic.networks.FtpUrl}

```python
FtpUrl(url: str | _CoreUrl | _BaseUrl)
```

기반 클래스: `AnyUrl`

ftp URL을 허용하는 타입입니다.

* TLD 필수 아님
* 호스트 필수 아님

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L162-L163)

## `PostgresDsn` {#pydantic.networks.PostgresDsn}

```python
PostgresDsn(url: str | _CoreMultiHostUrl | _BaseMultiHostUrl)
```

기반 클래스: `_BaseMultiHostUrl`

모든 Postgres DSN을 허용하는 타입입니다.

* 사용자 정보 필수
* TLD 필수 아님
* 호스트 필수
* 여러 호스트 지원

추가 검증이 필요한 경우, 검증기에서 이러한 프로퍼티를 사용하여 특정 동작을 강제할 수 있습니다.

```python
from pydantic import (
    BaseModel,
    HttpUrl,
    PostgresDsn,
    ValidationError,
    field_validator,
)

class MyModel(BaseModel):
    url: HttpUrl

m = MyModel(url='http://www.example.com')

# the repr() method for a url will display all properties of the url
print(repr(m.url))
#> HttpUrl('http://www.example.com/')
print(m.url.scheme)
#> http
print(m.url.host)
#> www.example.com
print(m.url.port)
#> 80

class MyDatabaseModel(BaseModel):
    db: PostgresDsn

    @field_validator('db')
    def check_db_name(cls, v):
        assert v.path and len(v.path) > 1, 'database must be provided'
        return v

m = MyDatabaseModel(db='postgres://user:pass@localhost:5432/foobar')
print(m.db)
#> postgres://user:pass@localhost:5432/foobar

try:
    MyDatabaseModel(db='postgres://user:pass@localhost:5432')
except ValidationError as e:
    print(e)
    '''
    1 validation error for MyDatabaseModel
    db
      Assertion failed, database must be provided
    assert (None)
     +  where None = PostgresDsn('postgres://user:pass@localhost:5432').path [type=assertion_error, input_value='postgres://user:pass@localhost:5432', input_type=str]
    '''
```

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L392-L393)

### `host` {#pydantic.networks.PostgresDsn.host}

`property`

```python
host: str
```

필수 URL 호스트입니다.

## `CockroachDsn` {#pydantic.networks.CockroachDsn}

```python
CockroachDsn(url: str | _CoreUrl | _BaseUrl)
```

기반 클래스: `AnyUrl`

모든 Cockroach DSN을 허용하는 타입입니다.

* 사용자 정보 필수
* TLD 필수 아님
* 호스트 필수

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L162-L163)

### `host` {#pydantic.networks.CockroachDsn.host}

`property`

```python
host: str
```

필수 URL 호스트입니다.

## `AmqpDsn` {#pydantic.networks.AmqpDsn}

```python
AmqpDsn(url: str | _CoreUrl | _BaseUrl)
```

기반 클래스: `AnyUrl`

모든 AMQP DSN을 허용하는 타입입니다.

* 사용자 정보 필수
* TLD 필수 아님
* 호스트 필수 아님

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L162-L163)

## `RedisDsn` {#pydantic.networks.RedisDsn}

```python
RedisDsn(url: str | _CoreUrl | _BaseUrl)
```

기반 클래스: `AnyUrl`

모든 Redis DSN을 허용하는 타입입니다.

* 사용자 정보 필수
* TLD 필수 아님
* 호스트 필수(예: `rediss://:pass@localhost`)

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L162-L163)

### `host` {#pydantic.networks.RedisDsn.host}

`property`

```python
host: str
```

필수 URL 호스트입니다.

## `MongoDsn` {#pydantic.networks.MongoDsn}

```python
MongoDsn(url: str | _CoreMultiHostUrl | _BaseMultiHostUrl)
```

기반 클래스: `_BaseMultiHostUrl`

모든 MongoDB DSN을 허용하는 타입입니다.

* 사용자 정보 필수 아님
* 데이터베이스 이름 필수 아님
* 포트 필수 아님
* 사용자 정보는 사용자 부분 없이 전달할 수 있습니다(예: `mongodb://mongodb0.example.com:27017`).

!!! warning
    포트를 지정하지 않으면 기본 MongoDB 포트 `27017`이 사용됩니다. 이 동작을 원하지 않으면 다음을 사용할 수 있습니다.

    ```python
    from typing import Annotated

    from pydantic_core import MultiHostUrl

    from pydantic import UrlConstraints

    MongoDsnNoDefaultPort = Annotated[
        MultiHostUrl,
        UrlConstraints(allowed_schemes=['mongodb', 'mongodb+srv']),
    ]
    ```

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L392-L393)

## `KafkaDsn` {#pydantic.networks.KafkaDsn}

```python
KafkaDsn(url: str | _CoreUrl | _BaseUrl)
```

기반 클래스: `AnyUrl`

모든 Kafka DSN을 허용하는 타입입니다.

* 사용자 정보 필수
* TLD 필수 아님
* 호스트 필수 아님

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L162-L163)

## `NatsDsn` {#pydantic.networks.NatsDsn}

```python
NatsDsn(url: str | _CoreMultiHostUrl | _BaseMultiHostUrl)
```

기반 클래스: `_BaseMultiHostUrl`

모든 NATS DSN을 허용하는 타입입니다.

NATS는 갈수록 더 긴밀히 연결되는 세계를 위해 만들어진 연결 기술입니다. 클라우드 공급업체, 온프레미스, 엣지, 웹과 모바일, 기기의 어떤 조합에서도 애플리케이션이 안전하게 통신할 수 있게 하는 단일 기술입니다. 자세히 보기: https://nats.io

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L392-L393)

## `MySQLDsn` {#pydantic.networks.MySQLDsn}

```python
MySQLDsn(url: str | _CoreUrl | _BaseUrl)
```

기반 클래스: `AnyUrl`

모든 MySQL DSN을 허용하는 타입입니다.

* 사용자 정보 필수
* TLD 필수 아님
* 호스트 필수 아님

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L162-L163)

## `MariaDBDsn` {#pydantic.networks.MariaDBDsn}

```python
MariaDBDsn(url: str | _CoreUrl | _BaseUrl)
```

기반 클래스: `AnyUrl`

모든 MariaDB DSN을 허용하는 타입입니다.

* 사용자 정보 필수
* TLD 필수 아님
* 호스트 필수 아님

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L162-L163)

## `ClickHouseDsn` {#pydantic.networks.ClickHouseDsn}

```python
ClickHouseDsn(url: str | _CoreUrl | _BaseUrl)
```

기반 클래스: `AnyUrl`

모든 ClickHouse DSN을 허용하는 타입입니다.

* 사용자 정보 필수
* TLD 필수 아님
* 호스트 필수 아님

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L162-L163)

## `SnowflakeDsn` {#pydantic.networks.SnowflakeDsn}

```python
SnowflakeDsn(url: str | _CoreUrl | _BaseUrl)
```

기반 클래스: `AnyUrl`

모든 Snowflake DSN을 허용하는 타입입니다.

* 사용자 정보 필수
* TLD 필수 아님
* 호스트 필수

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L162-L163)

### `host` {#pydantic.networks.SnowflakeDsn.host}

`property`

```python
host: str
```

필수 URL 호스트입니다.

## `EmailStr` {#pydantic.networks.EmailStr}

!!! info "Info"
    이 타입을 사용하려면 선택적 패키지 [`email-validator`](https://github.com/JoshData/python-email-validator)를 설치해야 합니다.

    ```bash
    pip install email-validator
    ```

이메일 주소를 검증합니다.

```python
from pydantic import BaseModel, EmailStr

class Model(BaseModel):
    email: EmailStr

print(Model(email='contact@mail.com'))
#> email='contact@mail.com'
```

## `NameEmail` {#pydantic.networks.NameEmail}

```python
NameEmail(name: str, email: str)
```

기반 클래스: `_repr.Representation`

!!! info "Info"
    이 타입을 사용하려면 선택적 패키지 [`email-validator`](https://github.com/JoshData/python-email-validator)를 설치해야 합니다.

    ```bash
    pip install email-validator
    ```

[RFC 5322](https://datatracker.ietf.org/doc/html/rfc5322#section-3.4)에 지정된 대로 이름과 이메일 주소의 조합을 검증합니다.

`NameEmail`에는 `name`과 `email`이라는 두 가지 프로퍼티가 있습니다. `name`이 제공되지 않으면 이메일 주소에서 추론됩니다.

```python
from pydantic import BaseModel, NameEmail

class User(BaseModel):
    email: NameEmail

user = User(email='Fred Bloggs <fred.bloggs@example.com>')
print(user.email)
#> Fred Bloggs <fred.bloggs@example.com>
print(user.email.name)
#> Fred Bloggs

user = User(email='fred.bloggs@example.com')
print(user.email)
#> fred.bloggs <fred.bloggs@example.com>
print(user.email.name)
#> fred.bloggs
```

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L1134-L1136)

## `IPvAnyAddress` {#pydantic.networks.IPvAnyAddress}

IPv4 또는 IPv6 주소를 검증합니다.

```python
from pydantic import BaseModel
from pydantic.networks import IPvAnyAddress

class IpModel(BaseModel):
    ip: IPvAnyAddress

print(IpModel(ip='127.0.0.1'))
#> ip=IPv4Address('127.0.0.1')

try:
    IpModel(ip='http://www.example.com')
except ValueError as e:
    print(e.errors())
    '''
    [
        {
            'type': 'ip_any_address',
            'loc': ('ip',),
            'msg': 'value is not a valid IPv4 or IPv6 address',
            'input': 'http://www.example.com',
        }
    ]
    '''
```

## `IPvAnyInterface` {#pydantic.networks.IPvAnyInterface}

IPv4 또는 IPv6 인터페이스를 검증합니다.

## `IPvAnyNetwork` {#pydantic.networks.IPvAnyNetwork}

IPv4 또는 IPv6 네트워크를 검증합니다.

## `validate_email` {#pydantic.networks.validate_email}

```python
validate_email(value: str) -> tuple[str, str]
```

[email-validator](https://pypi.org/project/email-validator/)를 사용하여 이메일 주소를 검증합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `tuple[str, str]` | 이메일의 로컬 부분("보기 좋은" 이메일 주소의 경우 이름)과 정규화된 이메일을 담은 튜플입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `PydanticCustomError` | 이메일이 유효하지 않은 경우입니다. |

!!! note "Note"
    다음 사항에 유의하세요.

    * 원시 IP 주소(리터럴) 도메인 부분은 허용되지 않습니다.
    * `"John Doe <local_part@domain.com>"` 스타일의 "보기 좋은" 이메일 주소도 처리됩니다.
    * 주소의 앞뒤 공백은 제거되지만 오류는 발생하지 않습니다.

소스 코드: [`pydantic/networks.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/networks.py#L1358-L1414)

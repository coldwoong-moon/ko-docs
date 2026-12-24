<!-- 원문: https://docs.pydantic.dev/2.14/examples/files/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

`pydantic`은 다양한 소스에서 오는 데이터를 검증하는 훌륭한 도구입니다.
이 섹션에서는 여러 종류의 파일에서 데이터를 검증하는 방법을 살펴봅니다.

!!! note
    아래의 파일 형식을 사용하여 구성/설정을 구문 분석한다면, 이러한 종류의 데이터를 구문 분석하는 기능을
    기본으로 지원하는 [`pydantic-settings`](https://docs.pydantic.dev/2.14/api/pydantic_settings/#pydantic_settings) 라이브러리의 사용을 고려해 볼 수
    있습니다.

## JSON 데이터

`.json` 파일은 사람이 읽을 수 있는 형식으로 키/값 데이터를 저장하는 일반적인 방법입니다.
다음은 `.json` 파일의 예입니다:

```json
{
    "name": "John Doe",
    "age": 30,
    "email": "john@example.com"
}
```

이 데이터를 검증하기 위해 `pydantic` 모델을 사용할 수 있습니다:

```python {test="skip"}
import pathlib

from pydantic import BaseModel, EmailStr, PositiveInt


class Person(BaseModel):
    name: str
    age: PositiveInt
    email: EmailStr


json_string = pathlib.Path('person.json').read_text()
person = Person.model_validate_json(json_string)
print(person)
#> name='John Doe' age=30 email='john@example.com'
```

파일의 데이터가 유효하지 않으면 `pydantic`은 [`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError)를 발생시킵니다.
다음과 같은 `.json` 파일이 있다고 해 봅시다:

```json
{
    "age": -30,
    "email": "not-an-email-address"
}
```

이 데이터에는 세 가지 결함이 있습니다:

1. `name` 필드가 누락되었습니다.
2. `age` 필드가 음수입니다.
3. `email` 필드가 유효한 이메일 주소가 아닙니다.

이 데이터를 검증하려고 하면 `pydantic`은 위의 모든 문제와 함께
[`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError)를 발생시킵니다:

```python {test="skip"}
import pathlib

from pydantic import BaseModel, EmailStr, PositiveInt, ValidationError


class Person(BaseModel):
    name: str
    age: PositiveInt
    email: EmailStr


json_string = pathlib.Path('person.json').read_text()
try:
    person = Person.model_validate_json(json_string)
except ValidationError as err:
    print(err)
    """
    3 validation errors for Person
    name
    Field required [type=missing, input_value={'age': -30, 'email': 'not-an-email-address'}, input_type=dict]
        For further information visit https://errors.pydantic.dev/2/v/missing
    age
    Input should be greater than 0 [type=greater_than, input_value=-30, input_type=int]
        For further information visit https://errors.pydantic.dev/2/v/greater_than
    email
    value is not a valid email address: An email address must have an @-sign. [type=value_error, input_value='not-an-email-address', input_type=str]
    """
```

`.json` 파일 안에 특정 유형의 데이터가 많이 있는 경우가 흔합니다.
예를 들어 사람 목록이 있을 수 있습니다:

```json
[
    {
        "name": "John Doe",
        "age": 30,
        "email": "john@example.com"
    },
    {
        "name": "Jane Doe",
        "age": 25,
        "email": "jane@example.com"
    }
]
```

이 경우 `list[Person]` 모델에 대해 데이터를 검증할 수 있습니다:

```python {test="skip"}
import pathlib

from pydantic import BaseModel, EmailStr, PositiveInt, TypeAdapter


class Person(BaseModel):
    name: str
    age: PositiveInt
    email: EmailStr


person_list_adapter = TypeAdapter(list[Person])  # (1)!

json_string = pathlib.Path('people.json').read_text()
people = person_list_adapter.validate_json(json_string)
print(people)
#> [Person(name='John Doe', age=30, email='john@example.com'), Person(name='Jane Doe', age=25, email='jane@example.com')]
```

1. [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)를 사용하여 `Person` 객체의 리스트를 검증합니다.
[`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)는 단일 타입에 대해 데이터를 검증하는 데 사용되는 Pydantic 구성 요소입니다.

레코드가 두 개라면 잘못된 것을 찾기 쉽습니다. 수천 개의 레코드가 있는 파일을 처리하는 파이프라인에서는
에러의 `loc`가 실패한 레코드의 인덱스를 알려 주며, 파이프라인이 무인으로 실행된다면
[Logfire](../errors/troubleshooting.md)가 실패한 검증을 필드 위치 및 거부된 값과 함께 기록하므로,
실행 후에 문제의 레코드를 찾을 수 있습니다.

## JSON lines 파일

`.json` 파일에서 객체 리스트를 검증하는 것과 비슷하게, `.jsonl` 파일에서도 객체 리스트를 검증할 수 있습니다.
`.jsonl` 파일은 줄 바꿈으로 구분된 JSON 객체의 시퀀스입니다.

다음 `.jsonl` 파일을 살펴보세요:

```json
{"name": "John Doe", "age": 30, "email": "john@example.com"}
{"name": "Jane Doe", "age": 25, "email": "jane@example.com"}
```

`.json` 파일에 사용한 것과 비슷한 접근 방식으로 이 데이터를 검증할 수 있습니다:

```python {test="skip"}
import pathlib

from pydantic import BaseModel, EmailStr, PositiveInt


class Person(BaseModel):
    name: str
    age: PositiveInt
    email: EmailStr


json_lines = pathlib.Path('people.jsonl').read_text().splitlines()
people = [Person.model_validate_json(line) for line in json_lines]
print(people)
#> [Person(name='John Doe', age=30, email='john@example.com'), Person(name='Jane Doe', age=25, email='jane@example.com')]
```

## CSV 파일

CSV는 표 형식 데이터를 저장하는 가장 일반적인 파일 형식 중 하나입니다.
CSV 파일의 데이터를 검증하려면 Python 표준 라이브러리의 `csv` 모듈을 사용하여 데이터를 불러오고
Pydantic 모델에 대해 검증할 수 있습니다.

다음 CSV 파일을 살펴보세요:

```csv
name,age,email
John Doe,30,john@example.com
Jane Doe,25,jane@example.com
```

이 데이터를 검증하는 방법은 다음과 같습니다:

```python {test="skip"}
import csv

from pydantic import BaseModel, EmailStr, PositiveInt


class Person(BaseModel):
    name: str
    age: PositiveInt
    email: EmailStr


with open('people.csv') as f:
    reader = csv.DictReader(f)
    people = [Person.model_validate(row) for row in reader]

print(people)
#> [Person(name='John Doe', age=30, email='john@example.com'), Person(name='Jane Doe', age=25, email='jane@example.com')]
```

## TOML 파일

TOML 파일은 단순하고 읽기 쉬워서 설정에 자주 사용됩니다.

다음 TOML 파일을 살펴보세요:

```toml
name = "John Doe"
age = 30
email = "john@example.com"
```

이 데이터를 검증하는 방법은 다음과 같습니다:

```python {test="skip"}
import tomllib

from pydantic import BaseModel, EmailStr, PositiveInt


class Person(BaseModel):
    name: str
    age: PositiveInt
    email: EmailStr


with open('person.toml', 'rb') as f:
    data = tomllib.load(f)

person = Person.model_validate(data)
print(person)
#> name='John Doe' age=30 email='john@example.com'
```

## YAML 파일

YAML(YAML Ain't Markup Language)은 사람이 읽을 수 있는 데이터 직렬화 형식으로, 설정 파일에 자주 사용됩니다.

다음 YAML 파일을 살펴보세요:

```yaml
name: John Doe
age: 30
email: john@example.com
```

[PyYAML](https://pypi.org/project/PyYAML/)을 사용하여 이 데이터를 검증하는 방법은 다음과 같습니다:

```python {test="skip"}
import yaml

from pydantic import BaseModel, EmailStr, PositiveInt


class Person(BaseModel):
    name: str
    age: PositiveInt
    email: EmailStr


with open('person.yaml') as f:
    data = yaml.safe_load(f)

person = Person.model_validate(data)
print(person)
#> name='John Doe' age=30 email='john@example.com'
```

## XML 파일

XML(eXtensible Markup Language)은 사람과 기계가 모두 읽을 수 있는 형식으로 문서를 인코딩하기 위한 규칙 집합을 정의하는 마크업 언어입니다.

다음 XML 파일을 살펴보세요:

```xml
<?xml version="1.0"?>
<person>
    <name>John Doe</name>
    <age>30</age>
    <email>john@example.com</email>
</person>
```

이 데이터를 검증하는 방법은 다음과 같습니다:

```python {test="skip"}
import xml.etree.ElementTree as ET

from pydantic import BaseModel, EmailStr, PositiveInt


class Person(BaseModel):
    name: str
    age: PositiveInt
    email: EmailStr


tree = ET.parse('person.xml').getroot()
data = {child.tag: child.text for child in tree}
person = Person.model_validate(data)
print(person)
#> name='John Doe' age=30 email='john@example.com'
```

## INI 파일

INI 파일은 섹션과 키-값 쌍을 사용하는 단순한 설정 파일 형식입니다. Windows 애플리케이션과 오래된 소프트웨어에서 흔히 사용됩니다.

다음 INI 파일을 살펴보세요:

```ini
[PERSON]
name = John Doe
age = 30
email = john@example.com
```

이 데이터를 검증하는 방법은 다음과 같습니다:

```python {test="skip"}
import configparser

from pydantic import BaseModel, EmailStr, PositiveInt


class Person(BaseModel):
    name: str
    age: PositiveInt
    email: EmailStr


config = configparser.ConfigParser()
config.read('person.ini')
person = Person.model_validate(config['PERSON'])
print(person)
#> name='John Doe' age=30 email='john@example.com'
```

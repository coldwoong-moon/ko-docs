<!-- 원문: https://docs.pydantic.dev/2.14/why/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 왜 Pydantic 검증을 사용할까요?

오늘날 Pydantic은 한 달에 <span id="download-count">매우 많이</span> 다운로드되며, 세계에서 가장 크고 널리 알려진 조직들이 사용하고 있습니다.

6년 전 시작된 이래로 왜 그렇게 많은 사람이 Pydantic을 채택했는지 알기는 어렵지만, 몇 가지 추측은 있습니다.

## 스키마 검증을 구동하는 타입 힌트 {#type-hints}

Pydantic이 검증에 사용하는 스키마는 일반적으로 Python [타입 힌트](https://docs.python.org/3/glossary.html#term-type-hint)로 정의됩니다.

최신 Python을 작성하고 있다면 이미 타입 힌트를 사용하는 방법을 알고 있으므로, 타입 힌트는 이 용도에 아주 적합합니다.
타입 힌트를 사용한다는 것은 Pydantic이 정적 타이핑 도구
([mypy](https://www.mypy-lang.org/), [Pyright](https://github.com/microsoft/pyright/) 등)와
IDE([PyCharm](https://www.jetbrains.com/pycharm/), [VSCode](https://code.visualstudio.com/) 등)와 잘 통합된다는 의미이기도 합니다.

???+ example "예제 - 타입 힌트만 사용"
    ```python
    from typing import Annotated, Literal

    from annotated_types import Gt

    from pydantic import BaseModel


    class Fruit(BaseModel):
        name: str  # (1)!
        color: Literal['red', 'green']  # (2)!
        weight: Annotated[float, Gt(0)]  # (3)!
        bazam: dict[str, list[tuple[int, bool, float]]]  # (4)!


    print(
        Fruit(
            name='Apple',
            color='red',
            weight=4.2,
            bazam={'foobar': [(1, True, 0.1)]},
        )
    )
    #> name='Apple' color='red' weight=4.2 bazam={'foobar': [(1, True, 0.1)]}
    ```

    1. `name` 필드에는 단순히 `str` 어노테이션이 지정되어 있습니다 &mdash; 모든 문자열이 허용됩니다.
    2. [`Literal`](../python/library/typing.md#typing.Literal) 타입은 `color`가 `'red'` 또는 `'green'`이도록 강제하는 데 사용됩니다.
    3. Python 타입으로 표현되지 않는 제약 조건을 적용하고 싶을 때도 [`Annotated`](../python/library/typing.md#typing.Annotated)와
       [`annotated-types`](https://github.com/annotated-types/annotated-types)를 사용하여 타이핑 지원을 유지하면서 제약 조건을 강제할 수 있습니다.
    4. "bazam"이 정말로 과일의 속성이라고 주장하는 것이 아니라, 임의로 복잡한 타입도 쉽게 검증할 수 있음을 보여 주려는 것입니다.

!!! tip "더 알아보기"
    [지원되는 타입에 대한 문서](concepts/types.md)를 참조하세요.

## 성능

Pydantic의 핵심 검증 로직은 별도의 패키지([`pydantic-core`](https://pypi.org/project/pydantic-core))에 구현되어 있으며,
대부분의 타입에 대한 검증이 Rust로 구현되어 있습니다.

그 결과 Pydantic은 Python에서 가장 빠른 데이터 검증 라이브러리 중 하나입니다.

??? example "성능 예제 - Pydantic과 전용 코드 비교"
    일반적으로 전용 코드는 범용 검증기보다 훨씬 빠르겠지만, 이 예제에서는
    JSON을 구문 분석하고 URL을 검증할 때 Pydantic이 전용 코드보다 >300% 빠릅니다.

    ```python {title="Performance Example" test="skip"}
    import json
    import timeit
    from urllib.parse import urlparse

    import requests

    from pydantic import HttpUrl, TypeAdapter

    reps = 7
    number = 100
    r = requests.get('https://api.github.com/emojis')
    r.raise_for_status()
    emojis_json = r.content


    def emojis_pure_python(raw_data):
        data = json.loads(raw_data)
        output = {}
        for key, value in data.items():
            assert isinstance(key, str)
            url = urlparse(value)
            assert url.scheme in ('https', 'http')
            output[key] = url


    emojis_pure_python_times = timeit.repeat(
        'emojis_pure_python(emojis_json)',
        globals={
            'emojis_pure_python': emojis_pure_python,
            'emojis_json': emojis_json,
        },
        repeat=reps,
        number=number,
    )
    print(f'pure python: {min(emojis_pure_python_times) / number * 1000:0.2f}ms')
    #> pure python: 5.32ms

    type_adapter = TypeAdapter(dict[str, HttpUrl])
    emojis_pydantic_times = timeit.repeat(
        'type_adapter.validate_json(emojis_json)',
        globals={
            'type_adapter': type_adapter,
            'HttpUrl': HttpUrl,
            'emojis_json': emojis_json,
        },
        repeat=reps,
        number=number,
    )
    print(f'pydantic: {min(emojis_pydantic_times) / number * 1000:0.2f}ms')
    #> pydantic: 1.54ms

    print(
        f'Pydantic {min(emojis_pure_python_times) / min(emojis_pydantic_times):0.2f}x faster'
    )
    #> Pydantic 3.45x faster
    ```

컴파일 언어로 작성된 다른 성능 중심 라이브러리와 달리, Pydantic은 [함수형 검증기](#customisation)를 통해 검증을 사용자 정의하는 기능도 훌륭하게 지원합니다.

!!! tip "더 알아보기"
    Samuel Colvin의 [PyCon 2023 발표](https://youtu.be/pWZw7hYoRVU)는 [`pydantic-core`](https://pypi.org/project/pydantic-core)가
    어떻게 동작하고 Pydantic과 어떻게 통합되는지 설명합니다.

## 직렬화

Pydantic은 모델을 세 가지 방법으로 직렬화하는 기능을 제공합니다:

1. 관련 Python 객체로 구성된 Python `dict`로 직렬화.
2. "JSON화 가능한" 타입으로만 구성된 Python `dict`로 직렬화.
3. JSON 문자열로 직렬화.

세 가지 모드 모두에서 특정 필드 제외, 설정되지 않은 필드 제외, 기본값 제외, `None` 값 제외를 통해 출력을 사용자 정의할 수 있습니다.

??? example "예제 - 세 가지 직렬화 방법"

    ```python
    from datetime import datetime

    from pydantic import BaseModel


    class Meeting(BaseModel):
        when: datetime
        where: bytes
        why: str = 'No idea'


    m = Meeting(when='2020-01-01T12:00', where='home')
    print(m.model_dump(exclude_unset=True))
    #> {'when': datetime.datetime(2020, 1, 1, 12, 0), 'where': b'home'}
    print(m.model_dump(exclude={'where'}, mode='json'))
    #> {'when': '2020-01-01T12:00:00', 'why': 'No idea'}
    print(m.model_dump_json(exclude_defaults=True))
    #> {"when":"2020-01-01T12:00:00","where":"home"}
    ```

!!! tip "더 알아보기"
    [직렬화에 대한 문서](concepts/serialization.md)를 참조하세요.

## JSON 스키마

모든 Pydantic 스키마에 대해 [JSON 스키마](https://json-schema.org/)를 생성할 수 있습니다 &mdash; 이를 통해 스스로 문서화되는 API를 만들고 JSON 스키마 형식을 지원하는 다양한 도구와 통합할 수 있습니다.

??? example "예제 - JSON 스키마"

    ```python
    from datetime import datetime

    from pydantic import BaseModel


    class Address(BaseModel):
        street: str
        city: str
        zipcode: str


    class Meeting(BaseModel):
        when: datetime
        where: Address
        why: str = 'No idea'


    print(Meeting.model_json_schema())
    """
    {
        '$defs': {
            'Address': {
                'properties': {
                    'street': {'title': 'Street', 'type': 'string'},
                    'city': {'title': 'City', 'type': 'string'},
                    'zipcode': {'title': 'Zipcode', 'type': 'string'},
                },
                'required': ['street', 'city', 'zipcode'],
                'title': 'Address',
                'type': 'object',
            }
        },
        'properties': {
            'when': {'format': 'date-time', 'title': 'When', 'type': 'string'},
            'where': {'$ref': '#/$defs/Address'},
            'why': {'default': 'No idea', 'title': 'Why', 'type': 'string'},
        },
        'required': ['when', 'where'],
        'title': 'Meeting',
        'type': 'object',
    }
    """
    ```

Pydantic은 [OpenAPI 3.1](https://spec.openapis.org/oas/v3.1.0.html)과 호환되는
JSON 스키마 명세의 최신 버전
([2020-12](https://json-schema.org/draft/2020-12/release-notes.html))을 준수합니다.

!!! tip "더 알아보기"
    [JSON 스키마에 대한 문서](concepts/json_schema.md)를 참조하세요.

## 엄격 모드와 데이터 강제 변환 {#strict-lax}

기본적으로 Pydantic은 흔한 잘못된 타입에 관대하며 데이터를 올바른 타입으로 강제 변환합니다 &mdash;
예를 들어 `int` 필드에 전달된 숫자 문자열은 `int`로 구문 분석됩니다.

Pydantic에는 [엄격 모드](concepts/strict_mode.md)도 있으며, 이 모드에서는 타입이 강제 변환되지 않고
입력 데이터가 예상 스키마와 정확히 일치하지 않으면 검증 에러가 발생합니다.

그러나 JSON에는 [`datetime`](../python/library/datetime.md#datetime.datetime), [`UUID`](../python/library/uuid.md#uuid.UUID), [`bytes`](../python/builtins/stdtypes.md#bytes) 같은 많은 일반적인 Python 타입에
대응하는 타입이 없으므로, JSON 데이터를 검증할 때 엄격 모드는 거의 쓸모가 없을 것입니다.

이를 해결하기 위해 Pydantic은 한 단계로 JSON을 구문 분석하고 검증할 수 있습니다. 이를 통해 합리적인 데이터 변환이
가능합니다(예: 문자열을 [`datetime`](../python/library/datetime.md#datetime.datetime) 객체로 구문 분석할 때). JSON 구문 분석이
Rust로 구현되어 있으므로 성능도 매우 뛰어납니다.

??? example "예제 - 실제로 유용한 엄격 모드"

    ```python
    from datetime import datetime

    from pydantic import BaseModel, ValidationError


    class Meeting(BaseModel):
        when: datetime
        where: bytes


    m = Meeting.model_validate({'when': '2020-01-01T12:00', 'where': 'home'})
    print(m)
    #> when=datetime.datetime(2020, 1, 1, 12, 0) where=b'home'
    try:
        m = Meeting.model_validate(
            {'when': '2020-01-01T12:00', 'where': 'home'}, strict=True
        )
    except ValidationError as e:
        print(e)
        """
        2 validation errors for Meeting
        when
          Input should be a valid datetime [type=datetime_type, input_value='2020-01-01T12:00', input_type=str]
        where
          Input should be a valid bytes [type=bytes_type, input_value='home', input_type=str]
        """

    m_json = Meeting.model_validate_json(
        '{"when": "2020-01-01T12:00", "where": "home"}'
    )
    print(m_json)
    #> when=datetime.datetime(2020, 1, 1, 12, 0) where=b'home'
    ```

!!! tip "더 알아보기"
    [엄격 모드에 대한 문서](concepts/strict_mode.md)를 참조하세요.

## 데이터클래스, TypedDict 등 {#dataclasses-typeddict-more}

Pydantic은 스키마를 만들고 검증과 직렬화를 수행하는 네 가지 방법을 제공합니다:

1. [`BaseModel`](concepts/models.md) &mdash; 인스턴스 메서드를 통해 많은 공통 유틸리티를 사용할 수 있는 Pydantic 자체의 슈퍼클래스입니다.
2. [Pydantic 데이터클래스](concepts/dataclasses.md) &mdash; 추가 검증을 수행하는 표준 데이터클래스의 래퍼입니다.
3. [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter) &mdash; 모든 타입을 검증과 직렬화에 맞게 조정하는 일반적인 방법입니다.
   이를 통해 [`TypedDict`](https://docs.pydantic.dev/2.14/api/standard_library_types/#typeddict)와 [`NamedTuple`](https://docs.pydantic.dev/2.14/api/standard_library_types/#named-tuples) 같은 타입은 물론
   ([`int`](../python/builtins/functions.md#int)나 [`timedelta`](../python/library/datetime.md#datetime.timedelta) 같은) 단순한 타입도 검증할 수 있습니다 &mdash; 지원되는 [모든 타입](concepts/types.md)을
   [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)와 함께 사용할 수 있습니다.
4. [`validate_call`](concepts/validation_decorator.md) &mdash; 함수를 호출할 때 검증을 수행하는 데코레이터입니다.

??? example "예제 - [`TypedDict`](../python/library/typing.md#typing.TypedDict)에 기반한 스키마"

    ```python
    from datetime import datetime

    from typing_extensions import NotRequired, TypedDict

    from pydantic import TypeAdapter


    class Meeting(TypedDict):
        when: datetime
        where: bytes
        why: NotRequired[str]


    meeting_adapter = TypeAdapter(Meeting)
    m = meeting_adapter.validate_python(  # (1)!
        {'when': '2020-01-01T12:00', 'where': 'home'}
    )
    print(m)
    #> {'when': datetime.datetime(2020, 1, 1, 12, 0), 'where': b'home'}
    meeting_adapter.dump_python(m, exclude={'where'})  # (2)!

    print(meeting_adapter.json_schema())  # (3)!
    """
    {
        'properties': {
            'when': {'format': 'date-time', 'title': 'When', 'type': 'string'},
            'where': {'format': 'binary', 'title': 'Where', 'type': 'string'},
            'why': {'title': 'Why', 'type': 'string'},
        },
        'required': ['when', 'where'],
        'title': 'Meeting',
        'type': 'object',
    }
    """
    ```

    1. [`TypedDict`](../python/library/typing.md#typing.TypedDict)에 대해 검증을 수행하는 [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)입니다.
       [`validate_json`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter.validate_json)을 사용하여 JSON 데이터를 직접 검증할 수도 있습니다.
    2. [`TypedDict`](../python/library/typing.md#typing.TypedDict)를 Python 객체로 직렬화하는 [`dump_python`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter.dump_python)입니다.
       [`dump_json`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter.dump_json)을 사용하여 JSON으로 직렬화할 수도 있습니다.
    3. [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)는 JSON 스키마도 생성할 수 있습니다.

## 사용자 정의 {#customisation}

함수형 검증기와 직렬화기, 그리고 사용자 정의 타입을 위한 강력한 프로토콜 덕분에 Pydantic이 동작하는 방식을 필드별 또는 타입별로 사용자 정의할 수 있습니다.

??? example "사용자 정의 예제 - wrap 검증기"
    "wrap 검증기"는 Pydantic V2에서 새로 추가되었으며 검증을 사용자 정의하는 가장 강력한 방법 중 하나입니다.

    ```python
    from datetime import datetime, timezone
    from typing import Any

    from pydantic_core.core_schema import ValidatorFunctionWrapHandler

    from pydantic import BaseModel, field_validator


    class Meeting(BaseModel):
        when: datetime

        @field_validator('when', mode='wrap')
        def when_now(
            cls, input_value: Any, handler: ValidatorFunctionWrapHandler
        ) -> datetime:
            if input_value == 'now':
                return datetime.now()
            when = handler(input_value)
            # in this specific application we know tz naive datetimes are in UTC
            if when.tzinfo is None:
                when = when.replace(tzinfo=timezone.utc)
            return when


    print(Meeting(when='2020-01-01T12:00+01:00'))
    #> when=datetime.datetime(2020, 1, 1, 12, 0, tzinfo=TzInfo(3600))
    print(Meeting(when='now'))
    #> when=datetime.datetime(2032, 1, 2, 3, 4, 5, 6)
    print(Meeting(when='2020-01-01T12:00'))
    #> when=datetime.datetime(2020, 1, 1, 12, 0, tzinfo=datetime.timezone.utc)
    ```

!!! tip "더 알아보기"
    [검증기](concepts/validators.md), [사용자 정의 직렬화기](concepts/serialization.md#serializers),
    [사용자 정의 타입](concepts/types.md#custom-types)에 대한 문서를 참조하세요.

## 생태계

이 글을 쓰는 시점에 GitHub에는 Pydantic에 의존하는 저장소가 466,400개, PyPI에는 Pydantic에 의존하는 패키지가 8,119개 있습니다.

Pydantic에 의존하는 주목할 만한 라이브러리는 다음과 같습니다:

* [`huggingface/transformers`](https://github.com/huggingface/transformers) 스타 138,570개
* [`hwchase17/langchain`](https://github.com/hwchase17/langchain) 스타 99,542개
* [`tiangolo/fastapi`](https://github.com/tiangolo/fastapi) 스타 80,497개
* [`apache/airflow`](https://github.com/apache/airflow) 스타 38,577개
* [`lm-sys/FastChat`](https://github.com/lm-sys/FastChat) 스타 37,650개
* [`microsoft/DeepSpeed`](https://github.com/microsoft/DeepSpeed) 스타 36,521개
* [`OpenBB-finance/OpenBBTerminal`](https://github.com/OpenBB-finance/OpenBBTerminal) 스타 35,971개
* [`gradio-app/gradio`](https://github.com/gradio-app/gradio) 스타 35,740개
* [`ray-project/ray`](https://github.com/ray-project/ray) 스타 35,176개
* [`pola-rs/polars`](https://github.com/pola-rs/polars) 스타 31,698개
* [`Lightning-AI/lightning`](https://github.com/Lightning-AI/lightning) 스타 28,902개
* [`mindsdb/mindsdb`](https://github.com/mindsdb/mindsdb) 스타 27,141개
* [`embedchain/embedchain`](https://github.com/embedchain/embedchain) 스타 24,379개
* [`pynecone-io/reflex`](https://github.com/pynecone-io/reflex) 스타 21,558개
* [`heartexlabs/label-studio`](https://github.com/heartexlabs/label-studio) 스타 20,571개
* [`Sanster/lama-cleaner`](https://github.com/Sanster/lama-cleaner) 스타 20,313개
* [`mlflow/mlflow`](https://github.com/mlflow/mlflow) 스타 19,393개
* [`RasaHQ/rasa`](https://github.com/RasaHQ/rasa) 스타 19,337개
* [`spotDL/spotify-downloader`](https://github.com/spotDL/spotify-downloader) 스타 18,604개
* [`chroma-core/chroma`](https://github.com/chroma-core/chroma) 스타 17,393개
* [`airbytehq/airbyte`](https://github.com/airbytehq/airbyte) 스타 17,120개
* [`openai/evals`](https://github.com/openai/evals) 스타 15,437개
* [`tiangolo/sqlmodel`](https://github.com/tiangolo/sqlmodel) 스타 15,127개
* [`ydataai/ydata-profiling`](https://github.com/ydataai/ydata-profiling) 스타 12,687개
* [`pyodide/pyodide`](https://github.com/pyodide/pyodide) 스타 12,653개
* [`dagster-io/dagster`](https://github.com/dagster-io/dagster) 스타 12,440개
* [`PaddlePaddle/PaddleNLP`](https://github.com/PaddlePaddle/PaddleNLP) 스타 12,312개
* [`matrix-org/synapse`](https://github.com/matrix-org/synapse) 스타 11,857개
* [`lucidrains/DALLE2-pytorch`](https://github.com/lucidrains/DALLE2-pytorch) 스타 11,207개
* [`great-expectations/great_expectations`](https://github.com/great-expectations/great_expectations) 스타 10,164개
* [`modin-project/modin`](https://github.com/modin-project/modin) 스타 10,002개
* [`aws/serverless-application-model`](https://github.com/aws/serverless-application-model) 스타 9,402개
* [`sqlfluff/sqlfluff`](https://github.com/sqlfluff/sqlfluff) 스타 8,535개
* [`replicate/cog`](https://github.com/replicate/cog) 스타 8,344개
* [`autogluon/autogluon`](https://github.com/autogluon/autogluon) 스타 8,326개
* [`lucidrains/imagen-pytorch`](https://github.com/lucidrains/imagen-pytorch) 스타 8,164개
* [`brycedrennan/imaginAIry`](https://github.com/brycedrennan/imaginAIry) 스타 8,050개
* [`vitalik/django-ninja`](https://github.com/vitalik/django-ninja) 스타 7,685개
* [`NVlabs/SPADE`](https://github.com/NVlabs/SPADE) 스타 7,632개
* [`bridgecrewio/checkov`](https://github.com/bridgecrewio/checkov) 스타 7,340개
* [`bentoml/BentoML`](https://github.com/bentoml/BentoML) 스타 7,322개
* [`skypilot-org/skypilot`](https://github.com/skypilot-org/skypilot) 스타 7,113개
* [`apache/iceberg`](https://github.com/apache/iceberg) 스타 6,853개
* [`deeppavlov/DeepPavlov`](https://github.com/deeppavlov/DeepPavlov) 스타 6,777개
* [`PrefectHQ/marvin`](https://github.com/PrefectHQ/marvin) 스타 5,454개
* [`NVIDIA/NeMo-Guardrails`](https://github.com/NVIDIA/NeMo-Guardrails) 스타 4,383개
* [`microsoft/FLAML`](https://github.com/microsoft/FLAML) 스타 4,035개
* [`jina-ai/discoart`](https://github.com/jina-ai/discoart) 스타 3,846개
* [`docarray/docarray`](https://github.com/docarray/docarray) 스타 3,007개
* [`aws-powertools/powertools-lambda-python`](https://github.com/aws-powertools/powertools-lambda-python) 스타 2,980개
* [`roman-right/beanie`](https://github.com/roman-right/beanie) 스타 2,172개
* [`art049/odmantic`](https://github.com/art049/odmantic) 스타 1,096개

Pydantic을 사용하는 더 많은 라이브러리는 [`Kludex/awesome-pydantic`](https://github.com/Kludex/awesome-pydantic)에서 찾을 수 있습니다.

Pydantic을 만드는 팀은 [Pydantic Logfire](integrations/logfire.md)도 만들고 있습니다. 이는 프로덕션에서 검증을 추적하고
디버깅하기 위한 네이티브 Pydantic 통합을 갖춘 관측성 플랫폼입니다.

## Pydantic을 사용하는 조직 {#using-pydantic}

Pydantic을 사용하는 주목할 만한 기업과 조직, 그리고 그들이 Pydantic을 사용한다는 것을 왜/어떻게 알게 되었는지에 대한 설명입니다.

아래의 조직들은 다음 기준 중 하나 이상을 충족하므로 포함되었습니다:

* 공개 저장소에서 Pydantic을 의존성으로 사용합니다.
* 조직 내부 도메인에서 Pydantic 문서 사이트로 유입된 트래픽이 있습니다 &mdash; 구체적인 리퍼러는 일반적으로 공개된 것이 아니므로 포함하지 않습니다.
* 조직 내 Pydantic 사용에 대해 Pydantic 팀과 해당 조직에 고용된 엔지니어가 직접 소통했습니다.

적절하고 이미 공개되어 있는 경우에는 추가 세부 정보를 포함했습니다.

### Adobe {#org-adobe}

[`adobe/dy-sql`](https://github.com/adobe/dy-sql)은 Pydantic을 사용합니다.

### Amazon and AWS {#org-amazon}

* [powertools-lambda-python](https://github.com/aws-powertools/powertools-lambda-python)
* [awslabs/gluonts](https://github.com/awslabs/gluonts)
* AWS는 2022년에 Pydantic 작업을 위해 [Samuel Colvin에게 $5,000를 후원](https://twitter.com/samuel_colvin/status/1549383169006239745)했습니다

### Anthropic {#org-anthropic}

[`anthropics/anthropic-sdk-python`](https://github.com/anthropics/anthropic-sdk-python)은 Pydantic을 사용합니다.

### Apple {#org-apple}

_(위에서 설명한 기준에 근거함)_

### ASML {#org-asml}

_(위에서 설명한 기준에 근거함)_

### AstraZeneca {#org-astrazeneca}

`AstraZeneca` GitHub 조직의 [여러 저장소](https://github.com/search?q=org%3AAstraZeneca+pydantic&type=code)가 Pydantic에 의존합니다.

### Cisco Systems {#org-cisco}

* Pydantic은 이 회사의 [Open Source Used In RADKit](https://www.cisco.com/c/dam/en_us/about/doing_business/open_source/docs/RADKit-149-1687424532.pdf) 보고서에 나열되어 있습니다.
* [`cisco/webex-assistant-sdk`](https://github.com/cisco/webex-assistant-sdk)

### Capital One {#org-capital_one}

_(위에서 설명한 기준에 근거함)_

### Comcast {#org-comcast}

_(위에서 설명한 기준에 근거함)_

### Datadog {#org-datadog}

* [`DataDog/integrations-core`](https://github.com/DataDog/integrations-core)와 다른 저장소에서 Pydantic을 광범위하게 사용
* Pydantic을 어떻게 사용하는지에 대해 Datadog 엔지니어와 소통.

### Facebook {#org-facebook}

`facebookresearch` GitHub 조직의 [여러 저장소](https://github.com/search?q=org%3Afacebookresearch+pydantic&type=code)가 Pydantic에 의존합니다.

### GitHub {#org-github}

GitHub는 2022년에 Pydantic에 $750를 후원했습니다

### Google {#org-google}

[`google/turbinia`](https://github.com/google/turbinia)와 다른 저장소에서 Pydantic을 광범위하게 사용합니다.

### HSBC {#org-hsbc}

_(위에서 설명한 기준에 근거함)_

### IBM {#org-ibm}

`IBM` GitHub 조직의 [여러 저장소](https://github.com/search?q=org%3AIBM+pydantic&type=code)가 Pydantic에 의존합니다.

### Intel {#org-intel}

_(위에서 설명한 기준에 근거함)_

### Intuit {#org-intuit}

_(위에서 설명한 기준에 근거함)_

### Intergovernmental Panel on Climate Change {#org-ipcc}

IPCC가 Pydantic을 어떻게 사용하는지 설명하는 [트윗](https://twitter.com/daniel_huppmann/status/1563461797973110785).

### JPMorgan {#org-jpmorgan}

_(위에서 설명한 기준에 근거함)_

### Jupyter {#org-jupyter}

* Jupyter 노트북 개발자들은 [하위 프로젝트에](https://github.com/pydantic/pydantic/issues/773) Pydantic을 사용하고 있습니다
* FastAPI 기반 Jupyter 서버 [Jupyverse](https://github.com/jupyter-server/jupyverse)를 통해 사용
* [FPS](https://github.com/jupyter-server/fps)의 설정 관리.

### Microsoft {#org-microsoft}

* [DeepSpeed](https://github.com/microsoft/DeepSpeed) 딥러닝 최적화 라이브러리는 Pydantic을 광범위하게 사용합니다
* `microsoft` GitHub 조직의 [여러 저장소](https://github.com/search?q=org%3Amicrosoft%20pydantic&type=code)가 Pydantic에 의존합니다
* Pydantic은 `Azure` GitHub 조직에서도 [사용](https://github.com/search?q=org%3AAzure%20pydantic&type=code)됩니다
* GitHub의 [댓글](https://github.com/tiangolo/fastapi/pull/26)은 Microsoft 엔지니어들이 Windows와 Office의 일부로 Pydantic을 사용하고 있음을 보여 줍니다

### Molecular Science Software Institute {#org-molssi}

`MolSSI` GitHub 조직의 [여러 저장소](https://github.com/search?q=org%3AMolSSI%20pydantic&type=code)가 Pydantic에 의존합니다.

### NASA {#org-nasa}

`NASA` GitHub 조직의 [여러 저장소](https://github.com/search?q=org%3Anasa%20pydantic&type=code)가 Pydantic에 의존합니다.

NASA는 제임스 웹 우주 망원경의 이미지를 처리하기 위해 JWST 프로젝트에서 FastAPI를 통해서도 Pydantic을 사용하고 있습니다. [이 트윗](https://twitter.com/benjamin_falk/status/1546947039363305472)을 참조하세요.

### Netflix {#org-netflix}

`Netflix` GitHub 조직의 [여러 저장소](https://github.com/search?q=org%3Anetflix%20pydantic&type=code)가 Pydantic에 의존합니다.

### NSA {#org-nsa}

[`nsacyber/WALKOFF`](https://github.com/nsacyber/WALKOFF) 저장소가 Pydantic에 의존합니다.

### NVIDIA {#org-nvidia}

`NVIDIA` GitHub 조직의 [여러 저장소](https://github.com/search?q=org%3ANVIDIA%20pydantic&type=code)가 Pydantic에 의존합니다.

[해당 문서](https://web.archive.org/web/20220628161919/https://docs.omniverse.nvidia.com/prod_services/prod_services/core/index.html)에 따르면 "Omniverse Services"가 Pydantic에 의존합니다.

### OpenAI {#org-openai}

GitHub의 [이](https://github.com/pydantic/pydantic/discussions/6372) 논의에 따르면 OpenAI는 ChatCompletions API에 Pydantic을 사용합니다.

전해지는 바에 따르면 OpenAI는 내부 서비스에 Pydantic을 광범위하게 사용합니다.

### Oracle {#org-oracle}

_(위에서 설명한 기준에 근거함)_

### Palantir {#org-palantir}

_(위에서 설명한 기준에 근거함)_

### Qualcomm {#org-qualcomm}

_(위에서 설명한 기준에 근거함)_

### Red Hat {#org-redhat}

_(위에서 설명한 기준에 근거함)_

### Revolut {#org-revolut}

전해지는 바에 따르면 Revolut의 모든 내부 서비스는 FastAPI로, 따라서 Pydantic으로 구축되어 있습니다.

### Robusta {#org-robusta}

[`robusta-dev/robusta`](https://github.com/robusta-dev/robusta) 저장소가 Pydantic에 의존합니다.

### Salesforce {#org-salesforce}

Salesforce는 2022년에 Pydantic 작업을 위해 [Samuel Colvin에게 $10,000를 후원](https://twitter.com/samuel_colvin/status/1501288247670063104)했습니다.

### Starbucks {#org-starbucks}

_(위에서 설명한 기준에 근거함)_

### Texas Instruments {#org-ti}

_(위에서 설명한 기준에 근거함)_

### Twilio {#org-twilio}

_(위에서 설명한 기준에 근거함)_

### Twitter {#org-twitter}

추천 엔진을 [오픈 소스로 공개](https://blog.twitter.com/engineering/en_us/topics/open-source/2023/twitter-recommendation-algorithm)한 Twitter의 [`the-algorithm`](https://github.com/twitter/the-algorithm) 저장소가 Pydantic을 사용합니다.

### UK Home Office {#org-ukhomeoffice}

_(위에서 설명한 기준에 근거함)_

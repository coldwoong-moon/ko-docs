<!-- 원문: https://docs.pydantic.dev/2.14/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# Pydantic 검증

[![CI](https://img.shields.io/github/actions/workflow/status/pydantic/pydantic/ci.yml?branch=main&logo=github&label=CI)](https://github.com/pydantic/pydantic/actions?query=event%3Apush+branch%3Amain+workflow%3ACI)
[![Coverage](https://coverage-badge.samuelcolvin.workers.dev/pydantic/pydantic.svg)](https://coverage-badge.samuelcolvin.workers.dev/redirect/pydantic/pydantic)<br>
[![pypi](https://img.shields.io/pypi/v/pydantic.svg)](https://pypi.python.org/pypi/pydantic)
[![CondaForge](https://img.shields.io/conda/v/conda-forge/pydantic.svg)](https://anaconda.org/conda-forge/pydantic)
[![downloads](https://static.pepy.tech/badge/pydantic/month)](https://pepy.tech/project/pydantic)<br>
[![license](https://img.shields.io/github/license/pydantic/pydantic.svg)](https://github.com/pydantic/pydantic/blob/main/LICENSE)
[![llms.txt](https://img.shields.io/badge/llms.txt-green)](https://pydantic.dev/docs/validation/latest/llms.txt)

문서 버전: [v2.14.4](https://github.com/pydantic/pydantic/releases/tag/v2.14.4).

Pydantic은 Python에서 가장 널리 사용되는 데이터 검증 라이브러리입니다.

빠르고 확장 가능한 Pydantic은 여러분의 린터/IDE/두뇌와 잘 어울립니다. 순수하고 표준적인 Python 3.10+로 데이터가 어떠해야 하는지 정의하고, Pydantic으로 검증하세요.

**Pydantic, Logfire, Pydantic AI에 관한 업데이트와 튜토리얼을 담은 뉴스레터 *The Pydantic Stack*을 구독하세요:**

<form method="POST" action="https://eu.customerioforms.com/forms/submit_action?site_id=53d2086c3c4214eaecaa&form_id=14b22611745b458&success_url=https://pydantic.dev/docs/validation/latest/get-started/" class="md-typeset" style="display: flex; align-items: center; gap: 0.5rem; max-width: 100%;">
    <input
    type="email"
    id="email_input"
    name="email"
    class="md-input md-input--stretch"
    style="flex: 1; background: var(--md-default-bg-color); color: var(--md-default-fg-color);"
    required
    placeholder="Email"
    data-1p-ignore
    data-lpignore="true"
    data-protonpass-ignore="true"
    data-bwignore="true"
    />
    <input type="hidden" id="source_input" name="source" value="pydantic" />
    <button type="submit" class="md-button md-button--primary">Subscribe</button>
</form>

## 왜 Pydantic을 사용하나요?

* **타입 힌트 기반** &mdash; Pydantic에서는 스키마 검증과 직렬화가 타입 어노테이션으로 제어됩니다. 배울 것이 적고, 작성할 코드도 적으며, IDE 및 정적 분석 도구와 통합됩니다. [더 알아보기…](why.md#type-hints)
* **속도** &mdash; Pydantic의 핵심 검증 로직은 Rust로 작성되었습니다. 그 결과 Pydantic은 Python에서 가장 빠른 데이터 검증 라이브러리 중 하나입니다. [더 알아보기…](why.md#performance)
* **JSON 스키마** &mdash; Pydantic 모델은 JSON 스키마를 내보낼 수 있어 다른 도구와 쉽게 통합할 수 있습니다. [더 알아보기…](why.md#json-schema)
* **엄격(Strict)** 모드와 **느슨한(Lax)** 모드 &mdash; Pydantic은 엄격 모드(데이터를 변환하지 않음) 또는 적절한 경우 데이터를 올바른 타입으로 강제 변환하려고 시도하는 느슨한 모드로 실행할 수 있습니다. [더 알아보기…](why.md#strict-lax)
* **데이터클래스**, **TypedDict** 등 &mdash; Pydantic은 `dataclass`와 `TypedDict`를 포함한 많은 표준 라이브러리 타입의 검증을 지원합니다. [더 알아보기…](why.md#dataclasses-typeddict-more)
* **사용자 정의** &mdash; Pydantic은 사용자 정의 검증기와 직렬화기로 데이터 처리 방식을 여러 강력한 방법으로 변경할 수 있게 합니다. [더 알아보기…](why.md#customisation)
* **생태계** &mdash; *FastAPI*, *huggingface*, *Django Ninja*, *SQLModel*, *LangChain* 같은 매우 인기 있는 라이브러리를
  포함하여 PyPI의 약 8,000개 패키지가 Pydantic을 사용합니다. [더 알아보기…](why.md#ecosystem)
* **실전 검증** &mdash; Pydantic은 월 5억 5천만 회 이상 다운로드되며 모든 FAANG 기업과 NASDAQ 상위 25개 기업 중 20개가 사용합니다. Pydantic으로 무언가를 하려고 한다면, 아마 다른 누군가가 이미 해 보았을 것입니다. [더 알아보기…](why.md#using-pydantic)

[Pydantic 설치](install.md)는 `pip install pydantic`만큼 간단합니다

## Pydantic 예제

Pydantic이 동작하는 모습을 보기 위해, `BaseModel`을 상속하는 사용자 정의 클래스를 만드는 간단한 예제로 시작해 봅시다:

```python {upgrade="skip" title="Validation Successful"}
from datetime import datetime

from pydantic import BaseModel, PositiveInt


class User(BaseModel):
    id: int  # (1)!
    name: str = 'John Doe'  # (2)!
    signup_ts: datetime | None  # (3)!
    tastes: dict[str, PositiveInt]  # (4)!


external_data = {
    'id': 123,
    'signup_ts': '2019-06-01 12:22',  # (5)!
    'tastes': {
        'wine': 9,
        b'cheese': 7,  # (6)!
        'cabbage': '1',  # (7)!
    },
}

user = User(**external_data)  # (8)!

print(user.id)  # (9)!
#> 123
print(user.model_dump())  # (10)!
"""
{
    'id': 123,
    'name': 'John Doe',
    'signup_ts': datetime.datetime(2019, 6, 1, 12, 22),
    'tastes': {'wine': 9, 'cheese': 7, 'cabbage': 1},
}
"""
```

1. `id`는 `int` 타입입니다. 어노테이션만 있는 선언은 이 필드가 필수임을 Pydantic에 알려 줍니다. 문자열,
   바이트열 또는 부동소수점 수는 가능하면 정수로 강제 변환되며, 그렇지 않으면 예외가 발생합니다.
2. `name`은 문자열입니다. 기본값이 있으므로 필수가 아닙니다.
3. `signup_ts`는 필수인 [`datetime`](../python/library/datetime.md#datetime.datetime) 필드이지만, `None` 값을 제공할 수 있습니다.
   Pydantic은 [유닉스 타임스탬프](https://en.wikipedia.org/wiki/Unix_time) 정수(예: `1496498400`)
   또는 날짜와 시간을 나타내는 문자열을 처리합니다.
4. `tastes`는 문자열 키와 양의 정수 값을 갖는 딕셔너리입니다. `PositiveInt` 타입은
   `Annotated[int, annotated_types.Gt(0)]`의 축약형입니다.
5. 여기서 입력은 [ISO 8601](https://en.wikipedia.org/wiki/ISO_8601) 형식의 날짜/시간이지만, Pydantic이
   [`datetime`](../python/library/datetime.md#datetime.datetime) 객체로 변환합니다.
6. 여기서 키는 `bytes`이지만, Pydantic이 문자열로 강제 변환합니다.
7. 마찬가지로, Pydantic은 문자열 `'1'`을 정수 `1`로 강제 변환합니다.
8. 외부 데이터를 키워드 인자로 `User`에 전달하여 `User`의 인스턴스를 만듭니다.
9. 필드는 모델의 어트리뷰트로 접근할 수 있습니다.
10. [`model_dump()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_dump)로 모델을 딕셔너리로 변환할 수 있습니다.

검증에 실패하면 Pydantic은 무엇이 잘못되었는지에 대한 상세 내역과 함께 에러를 발생시킵니다:

```python {upgrade="skip" title="Validation Error" test="skip" lint="skip"}
# continuing the above example...

from datetime import datetime
from pydantic import BaseModel, PositiveInt, ValidationError


class User(BaseModel):
    id: int
    name: str = 'John Doe'
    signup_ts: datetime | None
    tastes: dict[str, PositiveInt]


external_data = {'id': 'not an int', 'tastes': {}}  # (1)!

try:
    User(**external_data)  # (2)!
except ValidationError as e:
    print(e.errors())
    """
    [
        {
            'type': 'int_parsing',
            'loc': ('id',),
            'msg': 'Input should be a valid integer, unable to parse string as an integer',
            'input': 'not an int',
            'url': 'https://errors.pydantic.dev/2/v/int_parsing',
        },
        {
            'type': 'missing',
            'loc': ('signup_ts',),
            'msg': 'Field required',
            'input': {'id': 'not an int', 'tastes': {}},
            'url': 'https://errors.pydantic.dev/2/v/missing',
        },
    ]
    """
```

1. 여기서는 입력 데이터가 잘못되었습니다 &mdash; `id`가 유효한 정수가 아니고, `signup_ts`가 누락되었습니다.
2. `User`를 인스턴스화하려고 하면 에러 목록과 함께 [`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError)가 발생합니다.

## 누가 Pydantic을 사용하나요?

수백 개의 조직과 패키지가 Pydantic을 사용하고 있습니다. Pydantic을 사용하는 전 세계의 저명한 기업과 조직은 다음과 같습니다:



[Adobe](why.md#org-adobe) · [Amazon and AWS](why.md#org-amazon) · [Anthropic](why.md#org-anthropic) · [Apple](why.md#org-apple) · [ASML](why.md#org-asml) · [AstraZeneca](why.md#org-astrazeneca) · [Cisco Systems](why.md#org-cisco) · [Capital One](why.md#org-capital_one) · [Comcast](why.md#org-comcast) · [Datadog](why.md#org-datadog) · [Facebook](why.md#org-facebook) · [GitHub](why.md#org-github) · [Google](why.md#org-google) · [HSBC](why.md#org-hsbc) · [IBM](why.md#org-ibm) · [Intel](why.md#org-intel) · [Intuit](why.md#org-intuit) · [Intergovernmental Panel on Climate Change](why.md#org-ipcc) · [JPMorgan](why.md#org-jpmorgan) · [Jupyter](why.md#org-jupyter) · [Microsoft](why.md#org-microsoft) · [Molecular Science Software Institute](why.md#org-molssi) · [NASA](why.md#org-nasa) · [Netflix](why.md#org-netflix) · [NSA](why.md#org-nsa) · [NVIDIA](why.md#org-nvidia) · [OpenAI](why.md#org-openai) · [Oracle](why.md#org-oracle) · [Palantir](why.md#org-palantir) · [Qualcomm](why.md#org-qualcomm) · [Red Hat](why.md#org-redhat) · [Revolut](why.md#org-revolut) · [Robusta](why.md#org-robusta) · [Salesforce](why.md#org-salesforce) · [Starbucks](why.md#org-starbucks) · [Texas Instruments](why.md#org-ti) · [Twilio](why.md#org-twilio) · [Twitter](why.md#org-twitter) · [UK Home Office](why.md#org-ukhomeoffice)



Pydantic을 사용하는 오픈 소스 프로젝트의 더 포괄적인 목록은
[github의 의존 프로젝트 목록](https://github.com/pydantic/pydantic/network/dependents)을 참조하거나, [awesome-pydantic](https://github.com/Kludex/awesome-pydantic)에서 Pydantic을 사용하는 멋진 프로젝트를 찾아볼 수 있습니다.

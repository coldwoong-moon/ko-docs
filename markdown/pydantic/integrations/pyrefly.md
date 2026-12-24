<!-- 원문: https://docs.pydantic.dev/2.14/integrations/pyrefly/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

[Pyrefly](https://pyrefly.org/)는 여러 Pydantic 고유 기능을 기본적으로 지원하는 Python 타입 검사기이자 언어 서버입니다. 이 지원은 Pydantic과 Pyrefly가 설치되어 있으면 추가 설정 없이 바로 동작합니다.

Pyrefly는 [IDE 확장](https://pyrefly.org/en/docs/IDE/)과 [명령줄 타입 검사기](https://pyrefly.org/en/docs/installation/) 두 가지로 제공됩니다.

## IDE 확장

Pyrefly는 Pydantic 모델에서 정의로 이동, 자동 완성 같은 IDE 기능을 제공합니다.

다음은 Pydantic 고유의 `validation_alias` 키워드에 대한 Pyrefly의 이해를 바탕으로 한 시그니처 도움말의 예입니다:

![Pyrefly IDE 확장의 시그니처 도움말](../../../pydantic/img/pyrefly.png.webp)

`Model()`을 입력하면 Pyrefly는 `x` 필드를 채우기 위해 `x_`라는 이름을 사용해야 한다고 힌트를 줍니다.

## 타입 검사기

Pyrefly는 코드를 실행하기 전에 에러를 잡아낼 수도 있습니다. 다음 예제를 살펴보세요:

```python {test="skip" linenums="1"}
from pydantic import BaseModel, ConfigDict


class Model1(BaseModel, frozen=True):
    x: int


class Model2(BaseModel):
    model_config = ConfigDict(frozen=True)
    x: int


model1 = Model1(x=0)
model1.x = 1  # validation error: mutating a frozen field

model2 = Model2(x=0)
model2.x = 1  # validation error: mutating a frozen field
```

`Model1`은 [표준 타입 시스템 기능](https://typing.python.org/en/latest/spec/dataclasses.html#the-dataclass-transform-decorator)을 사용하여 동결되었음을 선언하므로, 어떤 타입 검사기를 선택하든 `model1.x`를 변경할 때 발생하는 검증 에러를 잡아냅니다. 그러나 Pydantic `ConfigDict` 클래스를 특별히 지원하지 않는 타입 검사기는 `model2.x`를 변경할 때 발생하는 검증 에러를 놓칩니다.

Pyrefly는 두 에러를 모두 잡아냅니다:

```output
ERROR Cannot set field `x` [read-only]
  --> foo.py:11:1
   |
11 | model1.x = 1  # validation error: mutating a frozen field
   | ^^^^^^^^
   |
  This field belongs to a frozen Pydantic model
ERROR Cannot set field `x` [read-only]
  --> foo.py:14:1
   |
14 | model2.x = 1  # validation error: mutating a frozen field
   | ^^^^^^^^
   |
  This field belongs to a frozen Pydantic model
```

자세한 내용은 [Pyrefly 문서](https://pyrefly.org/en/docs/pydantic/)를 참조하세요.

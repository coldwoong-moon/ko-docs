<!-- 원문: https://docs.pydantic.dev/2.14/examples/orms/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

Pydantic은 ORM(객체 관계 매핑) 라이브러리의 모델을 정의하는 훌륭한 도구 역할을 합니다.
ORM은 객체를 데이터베이스 테이블에 매핑하거나 그 반대로 매핑하는 데 사용됩니다.

## SQLAlchemy

Pydantic은 데이터베이스 모델의 스키마를 정의하는 데 사용할 수 있으므로 SQLAlchemy와 함께 사용할 수 있습니다.

!!! warning "코드 중복"
    Pydantic을 SQLAlchemy와 함께 사용하면 코드 중복으로 인해 불편을 겪을 수 있습니다.
    이러한 어려움을 겪고 있다면, Pydantic을 SQLAlchemy와 통합하여 코드 중복의 상당 부분을 제거하는 [`SQLModel`](https://sqlmodel.tiangolo.com/)도 고려해 볼 수 있습니다.

순수한 Pydantic을 SQLAlchemy와 함께 사용하고 싶다면, 아래 예제와 같이 SQLAlchemy 모델과 나란히 Pydantic 모델을
사용하는 것이 좋습니다. 이 경우 Pydantic의 별칭 기능을 활용하여 `Column`의 이름을 예약된 SQLAlchemy 필드의 이름을 따서 지정함으로써 충돌을 피합니다.

```python
import sqlalchemy as sa
from sqlalchemy.orm import declarative_base

from pydantic import BaseModel, ConfigDict, Field


class MyModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    metadata: dict[str, str] = Field(alias='metadata_')


Base = declarative_base()


class MyTableModel(Base):
    __tablename__ = 'my_table'
    id = sa.Column('id', sa.Integer, primary_key=True)
    # 'metadata' is reserved by SQLAlchemy, hence the '_'
    metadata_ = sa.Column('metadata', sa.JSON)


sql_model = MyTableModel(metadata_={'key': 'val'}, id=1)
pydantic_model = MyModel.model_validate(sql_model)

print(pydantic_model.model_dump())
#> {'metadata': {'key': 'val'}}
print(pydantic_model.model_dump(by_alias=True))
#> {'metadata_': {'key': 'val'}}
```

!!! note
    위의 예제는 필드를 채울 때 별칭이 필드 이름보다 우선하기 때문에 동작합니다.
    `SQLModel`의 `metadata` 어트리뷰트에 접근하면 `ValidationError`가 발생합니다.

ORM 객체를 검증하면 덜 명백한 종류의 실패가 드러날 수 있습니다. 제약 조건이 추가되기 전에 기록된 행이나,
모델은 허용하지 않지만 `NULL`을 허용하는 열이 그 예입니다. 이러한 것들은 문제의 행이 실제로 읽힐 때만 실패하며,
이는 배포 후 한참 뒤일 수 있습니다. [실패한 검증을 기록](../errors/troubleshooting.md)하면
구조화된 에러와 거부된 값이 보관되므로, 문제가 되는 데이터를 식별하는 데 도움이
될 수 있습니다.

<!-- TODO: add examples for Django with Pydantic models -->

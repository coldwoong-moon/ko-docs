<!-- 원문: https://docs.sqlalchemy.org/en/21/faq/thirdparty.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 서드파티 통합 문제

- [“`numpy.int64`”, “`numpy.bool_`” 등과 관련된 오류가 발생합니다.](#i-m-getting-errors-related-to-numpy-int64-numpy-bool-etc)
- [SQL expression for WHERE/HAVING role expected, got True](#sql-expression-for-where-having-role-expected-got-true)

## “`numpy.int64`”, “`numpy.bool_`” 등과 관련된 오류가 발생합니다.

[numpy](https://numpy.org) 패키지에는 Python의 숫자 타입을 확장하는 자체 숫자 데이터 타입이 있지만, 경우에 따라 SQLAlchemy의 일부 동작과, 그리고 경우에 따라 사용 중인 기반 DBAPI 드라이버의 동작과 조화시키는 것이 불가능한 동작이 포함되어 있습니다.

발생할 수 있는 두 가지 오류는 psycopg2 같은 백엔드에서의 `ProgrammingError: can't adapt type 'numpy.int64'`와 `ArgumentError: SQL expression object expected, got object of type <class 'numpy.bool_'> instead`입니다. 더 최근 버전의 SQLAlchemy에서는 후자가 `ArgumentError: SQL expression for WHERE/HAVING role expected, got True`일 수 있습니다.

첫 번째 경우 문제는 psycopg2에 `int64` 데이터 타입에 대한 적절한 조회 항목이 없어 쿼리가 이를 직접 받지 않기 때문입니다. 이는 다음을 바탕으로 한 코드로 보여 줄 수 있습니다:

```python
import numpy

class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)
    data = Column(Integer)

# .. later
session.add(A(data=numpy.int64(10)))
session.commit()
```

후자의 경우 문제는 `numpy.int64` 데이터 타입이 `__eq__()` 메서드를 재정의하고 표현식의 반환 타입이 `numpy.True`나 `numpy.False`가 되도록 강제하기 때문입니다. 이는 Python 같음 비교에서 [`ColumnElement`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 표현식을 반환할 것으로 예상하는 SQLAlchemy 표현식 언어의 동작을 깨뜨립니다.

```pycon+sql
>>> import numpy
>>> from sqlalchemy import column, Integer
>>> print(column("x", Integer) == numpy.int64(10))  # works
x = :x_1
>>> print(numpy.int64(10) == column("x", Integer))  # breaks
False
```

이 오류는 모두 같은 방법으로 해결합니다. 즉 특수한 numpy 데이터 타입을 일반 Python 값으로 바꾸어야 합니다. 예로는 `numpy.int32`와 `numpy.int64` 같은 타입에 Python `int()` 함수를 적용하고, `numpy.float32`에 Python `float()` 함수를 적용하는 것이 있습니다:

```python
data = numpy.int64(10)

session.add(A(data=int(data)))

result = session.execute(select(A.data).where(int(data) == A.data))

session.commit()
```

## SQL expression for WHERE/HAVING role expected, got True

[“numpy.int64”, “numpy.bool_” 등과 관련된 오류가 발생합니다.](#numpy-int64)를 참고하세요.

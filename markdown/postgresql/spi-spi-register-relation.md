<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-register-relation.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_register_relation {#SPI-SPI-REGISTER-RELATION}

SPI_register_relation: 임시 이름 있는 릴레이션을 SPI 쿼리에서 이름으로 사용할 수 있게 합니다

## 개요

```text
int SPI_register_relation(EphemeralNamedRelation enr)
```

## 설명

`SPI_register_relation`은 연관된 정보와 함께 임시 이름 있는 릴레이션을 현재 SPI 연결을 통해 플랜을 세우고 실행하는 쿼리에서 사용할 수 있게 합니다.

## 인수

`EphemeralNamedRelation enr`
:   임시 이름 있는 릴레이션의 레지스트리 항목

## 반환 값

명령이 성공적으로 실행되었으면 다음의 (음수가 아닌) 값이 반환됩니다.

`SPI_OK_REL_REGISTER`
:   릴레이션이 이름으로 성공적으로 등록된 경우

오류가 발생하면 다음의 음수 값 중 하나가 반환됩니다.

`SPI_ERROR_ARGUMENT`
:   `enr`이 `NULL`이거나 그 `name` 필드가 `NULL`인 경우

`SPI_ERROR_UNCONNECTED`
:   연결되지 않은 C 함수에서 호출한 경우

`SPI_ERROR_REL_DUPLICATE`
:   `enr`의 `name` 필드에 지정된 이름이 이 연결에 이미 등록되어 있는 경우

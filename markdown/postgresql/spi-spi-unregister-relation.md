<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-unregister-relation.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_unregister_relation {#SPI-SPI-UNREGISTER-RELATION}

SPI_unregister_relation: 임시 이름 있는 릴레이션을 레지스트리에서 제거합니다

## 개요

```text
int SPI_unregister_relation(const char * name)
```

## 설명

`SPI_unregister_relation`은 현재 연결의 레지스트리에서 임시 이름 있는 릴레이션을 제거합니다.

## 인수

`const char * name`
:   릴레이션 레지스트리 항목의 이름

## 반환 값

명령이 성공적으로 실행되었으면 다음의 (음수가 아닌) 값이 반환됩니다.

`SPI_OK_REL_UNREGISTER`
:   tuplestore가 레지스트리에서 성공적으로 제거된 경우

오류가 발생하면 다음의 음수 값 중 하나가 반환됩니다.

`SPI_ERROR_ARGUMENT`
:   `name`이 `NULL`인 경우

`SPI_ERROR_UNCONNECTED`
:   연결되지 않은 C 함수에서 호출한 경우

`SPI_ERROR_REL_NOT_FOUND`
:   `name`을 현재 연결의 레지스트리에서 찾을 수 없는 경우

<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-freetuple.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_freetuple {#SPI-SPI-FREETUPLE}

SPI_freetuple: 상위 실행기 컨텍스트에 할당된 행을 해제합니다

## 개요

```text
void SPI_freetuple(HeapTuple row)
```

## 설명

`SPI_freetuple`은 이전에 상위 실행기 컨텍스트에 할당된 행을 해제합니다.

이 함수는 더 이상 일반 `heap_freetuple`과 다르지 않습니다. 기존 코드의 하위 호환성을 위해서만 유지됩니다.

## 인수

`HeapTuple row`
:   해제할 행

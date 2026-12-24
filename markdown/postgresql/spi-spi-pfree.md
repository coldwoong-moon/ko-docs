<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-pfree.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_pfree {#SPI-SPI-PFREE}

SPI_pfree: 상위 실행기 컨텍스트에서 메모리를 해제합니다

## 개요

```text
void SPI_pfree(void * pointer)
```

## 설명

`SPI_pfree`는 이전에 `SPI_palloc`이나 `SPI_repalloc`을 사용하여 할당한 메모리를 해제합니다.

이 함수는 더 이상 일반 `pfree`와 다르지 않습니다. 기존 코드의 하위 호환성을 위해서만 유지됩니다.

## 인수

`void * pointer`
:   해제할 기존 저장 공간에 대한 포인터

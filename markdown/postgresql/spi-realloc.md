<!-- 원문: https://www.postgresql.org/docs/19/spi-realloc.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_repalloc {#SPI-REALLOC}

SPI_repalloc: 상위 실행기 컨텍스트에서 메모리를 재할당합니다

## 개요

```text
void * SPI_repalloc(void * pointer, Size size)
```

## 설명

`SPI_repalloc`은 이전에 `SPI_palloc`을 사용하여 할당한 메모리 세그먼트의 크기를 변경합니다.

이 함수는 더 이상 일반 `repalloc`과 다르지 않습니다. 기존 코드의 하위 호환성을 위해서만 유지됩니다.

## 인수

`void * pointer`
:   변경할 기존 저장 공간에 대한 포인터

`Size size`
:   할당할 저장 공간의 바이트 단위 크기

## 반환 값

기존 영역의 내용이 복사된, 지정한 크기의 새 저장 공간에 대한 포인터

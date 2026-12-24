<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-palloc.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_palloc {#SPI-SPI-PALLOC}

SPI_palloc: 상위 실행기 컨텍스트에 메모리를 할당합니다

## 개요

```text
void * SPI_palloc(Size size)
```

## 설명

`SPI_palloc`은 상위 실행기 컨텍스트에 메모리를 할당합니다.

이 함수는 SPI에 연결되어 있는 동안에만 사용할 수 있습니다. 그렇지 않으면 오류를 발생시킵니다.

## 인수

`Size size`
:   할당할 저장 공간의 바이트 단위 크기

## 반환 값

지정한 크기의 새 저장 공간에 대한 포인터

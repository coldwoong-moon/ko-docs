<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-result-code-string.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_result_code_string {#SPI-SPI-RESULT-CODE-STRING}

SPI_result_code_string: 오류 코드를 문자열로 반환합니다

## 개요

```text
const char * SPI_result_code_string(int code);
```

## 설명

`SPI_result_code_string`은 여러 SPI 함수가 반환하거나 `SPI_result`에 저장된 결과 코드의 문자열 표현을 반환합니다.

## 인수

`int code`
:   결과 코드

## 반환 값

결과 코드의 문자열 표현입니다.

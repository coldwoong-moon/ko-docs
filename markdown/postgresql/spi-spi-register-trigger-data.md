<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-register-trigger-data.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_register_trigger_data {#SPI-SPI-REGISTER-TRIGGER-DATA}

SPI_register_trigger_data: 임시 트리거 데이터를 SPI 쿼리에서 사용할 수 있게 합니다

## 개요

```text
int SPI_register_trigger_data(TriggerData *tdata)
```

## 설명

`SPI_register_trigger_data`는 트리거가 캡처한 모든 임시 릴레이션을 현재 SPI 연결을 통해 플랜을 세우고 실행하는 쿼리에서 사용할 수 있게 합니다. 현재 이는 `REFERENCING OLD/NEW TABLE AS` ... 절로 정의한 `AFTER` 트리거가 캡처한 전환 테이블을 의미합니다. 이 함수는 연결한 뒤 PL 트리거 핸들러 함수가 호출해야 합니다.

## 인수

`TriggerData *tdata`
:   트리거 핸들러 함수에 `fcinfo->context`로 전달된 `TriggerData` 객체

## 반환 값

명령이 성공적으로 실행되었으면 다음의 (음수가 아닌) 값이 반환됩니다.

`SPI_OK_TD_REGISTER`
:   캡처된 트리거 데이터(있는 경우)가 성공적으로 등록된 경우

오류가 발생하면 다음의 음수 값 중 하나가 반환됩니다.

`SPI_ERROR_ARGUMENT`
:   `tdata`가 `NULL`인 경우

`SPI_ERROR_UNCONNECTED`
:   연결되지 않은 C 함수에서 호출한 경우

`SPI_ERROR_REL_DUPLICATE`
:   트리거 데이터의 일시적 릴레이션 이름이 이 연결에 이미 등록되어 있는 경우

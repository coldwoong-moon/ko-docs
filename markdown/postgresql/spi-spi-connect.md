<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-connect.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_connect {#SPI-SPI-CONNECT}

SPI_connect, SPI_connect_ext: C 함수를 SPI 관리자에 연결합니다

## 개요

```text
int SPI_connect(void)
```

```text
int SPI_connect_ext(int options)
```

## 설명

`SPI_connect`는 C 함수 호출에서 SPI 관리자로의 연결을 엽니다. SPI를 통해 명령을 실행하려면 이 함수를 호출해야 합니다. 일부 유틸리티 SPI 함수는 연결되지 않은 C 함수에서도 호출할 수 있습니다.

`SPI_connect_ext`도 같은 일을 하지만 옵션 플래그를 전달할 수 있는 인수가 있습니다. 현재 다음 옵션 값을 사용할 수 있습니다.

`SPI_OPT_NONATOMIC`
:   SPI 연결을 *비원자적(nonatomic)*으로 설정하며, 이는 트랜잭션 제어 호출(`SPI_commit`, `SPI_rollback`)이 허용된다는 의미입니다. 그렇지 않으면 이 함수들을 호출할 때 즉시 오류가 발생합니다.

`SPI_connect()`는 `SPI_connect_ext(0)`과 동등합니다.

## 반환 값

`SPI_OK_CONNECT`
:   성공한 경우

이 함수들이 `void`가 아니라 `int`를 반환하는 것은 역사적인 이유 때문입니다. 모든 실패 사례는 `ereport`나 `elog`를 통해 보고됩니다. (PostgreSQL v10 이전 버전에서는 전부는 아니지만 일부 실패가 결과 값 `SPI_ERROR_CONNECT`로 보고되었습니다.)

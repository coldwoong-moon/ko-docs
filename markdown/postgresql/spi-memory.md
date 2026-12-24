<!-- 원문: https://www.postgresql.org/docs/19/spi-memory.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 45.3. 메모리 관리 {#SPI-MEMORY}

PostgreSQL은 *메모리 컨텍스트* 안에서 메모리를 할당합니다. 메모리 컨텍스트는 여러 곳에서 이루어지고 서로 다른 기간 동안 유지되어야 하는 할당을 관리하는 편리한 방법을 제공합니다. 컨텍스트를 파괴하면 그 안에 할당된 모든 메모리가 해제됩니다. 따라서 메모리 누수를 피하기 위해 개별 객체를 추적할 필요가 없으며, 대신 비교적 적은 수의 컨텍스트만 관리하면 됩니다. `palloc`과 관련 함수는 "현재" 컨텍스트에서 메모리를 할당합니다.

`SPI_connect`는 새 메모리 컨텍스트를 생성하고 이를 현재 컨텍스트로 만듭니다. `SPI_finish`는 이전의 현재 메모리 컨텍스트를 복원하고 `SPI_connect`가 생성한 컨텍스트를 파괴합니다. 이러한 동작은 C 함수 안에서 이루어진 일시적인 메모리 할당이 C 함수가 종료될 때 회수되도록 보장하여 메모리 누수를 피합니다.

하지만 C 함수가 할당된 메모리에 있는 객체(참조로 전달되는 데이터 타입의 값 등)를 반환해야 하면, 적어도 SPI에 연결되어 있는 동안에는 `palloc`을 사용하여 그 메모리를 할당할 수 없습니다. 그렇게 하면 `SPI_finish`가 객체의 할당을 해제하여 C 함수가 안정적으로 동작하지 않습니다. 이 문제를 해결하려면 `SPI_palloc`을 사용하여 반환 객체를 위한 메모리를 할당하세요. `SPI_palloc`은 "상위 실행기 컨텍스트", 즉 `SPI_connect`를 호출했을 때 현재 컨텍스트였던 메모리 컨텍스트에 메모리를 할당하며, 이는 C 함수에서 반환되는 값에 정확히 알맞은 컨텍스트입니다. 이 절에서 설명하는 다른 유틸리티 함수 중 여럿도 상위 실행기 컨텍스트에 생성된 객체를 반환합니다.

`SPI_connect`를 호출하면 `SPI_connect`가 생성하는 C 함수의 비공개 컨텍스트가 현재 컨텍스트가 됩니다. `palloc`, `repalloc` 또는 SPI 유틸리티 함수가 수행하는 모든 할당은 (이 절에서 설명하는 경우를 제외하고) 이 컨텍스트에서 이루어집니다. C 함수가 (`SPI_finish`를 통해) SPI 관리자에서 연결을 해제하면 현재 컨텍스트가 상위 실행기 컨텍스트로 복원되고, C 함수 메모리 컨텍스트에서 이루어진 모든 할당이 해제되어 더 이상 사용할 수 없습니다.

**목차**

-   [SPI_palloc](spi-spi-palloc.md): 상위 실행기 컨텍스트에 메모리를 할당합니다
-   [SPI_repalloc](spi-realloc.md): 상위 실행기 컨텍스트에서 메모리를 재할당합니다
-   [SPI_pfree](spi-spi-pfree.md): 상위 실행기 컨텍스트에서 메모리를 해제합니다
-   [SPI_copytuple](spi-spi-copytuple.md): 상위 실행기 컨텍스트에 행의 사본을 만듭니다
-   [SPI_returntuple](spi-spi-returntuple.md): 튜플을 Datum으로 반환할 준비를 합니다
-   [SPI_modifytuple](spi-spi-modifytuple.md): 주어진 행의 선택된 필드를 교체하여 행을 생성합니다
-   [SPI_freetuple](spi-spi-freetuple.md): 상위 실행기 컨텍스트에 할당된 행을 해제합니다
-   [SPI_freetuptable](spi-spi-freetupletable.md): `SPI_execute`나 비슷한 함수가 생성한 행 집합을 해제합니다
-   [SPI_freeplan](spi-spi-freeplan.md): 이전에 저장한 준비된 문을 해제합니다

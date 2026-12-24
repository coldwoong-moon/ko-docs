<!-- 원문: https://www.postgresql.org/docs/19/pltcl-procnames.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 42.12. Tcl 프로시저 이름 {#PLTCL-PROCNAMES}

PostgreSQL에서는 함수를 서로 다른 스키마에 두거나 인수의 개수나 타입이 다르면 같은 함수 이름을 서로 다른 함수 정의에 사용할 수 있습니다. 하지만 Tcl에서는 모든 프로시저 이름이 서로 달라야 합니다. PL/Tcl은 이를 처리하기 위해 내부 Tcl 프로시저 이름에 인수 타입 이름을 포함하고, 같은 Tcl 인터프리터에 이전에 로드된 모든 함수의 이름과 다르게 만드는 데 필요하면 함수의 객체 ID(OID)를 내부 Tcl 프로시저 이름에 덧붙입니다. 따라서 이름은 같고 인수 타입이 다른 PostgreSQL 함수는 Tcl에서도 서로 다른 프로시저가 됩니다. 이는 보통 PL/Tcl 프로그래머가 신경 쓸 일이 아니지만 디버깅할 때 보일 수 있습니다.

다른 이유도 있지만 이 때문에, PL/Tcl 함수는 다른 PL/Tcl 함수를 직접(즉 Tcl 안에서) 호출할 수 없습니다. 그렇게 해야 하면 `spi_exec`나 관련 명령을 사용하여 SQL을 거쳐야 합니다.

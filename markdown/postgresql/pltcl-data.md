<!-- 원문: https://www.postgresql.org/docs/19/pltcl-data.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 42.3. PL/Tcl의 데이터 값 {#PLTCL-DATA}

PL/Tcl 함수의 코드에 제공되는 인수 값은 단순히 입력 인수를 (`SELECT` 문으로 표시한 것과 똑같이) 텍스트 형식으로 변환한 것입니다. 반대로 `return`과 `return_next` 명령은 함수에 선언된 결과 타입이나 복합 결과 타입의 지정된 열에 허용되는 입력 형식의 문자열이면 무엇이든 받아들입니다.

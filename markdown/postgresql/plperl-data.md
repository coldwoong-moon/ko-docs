<!-- 원문: https://www.postgresql.org/docs/19/plperl-data.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 43.2. PL/Perl의 데이터 값 {#PLPERL-DATA}

PL/Perl 함수의 코드에 제공되는 인수 값은 단순히 입력 인수를 (`SELECT` 문으로 표시한 것과 똑같이) 텍스트 형식으로 변환한 것입니다. 반대로 `return`과 `return_next` 명령은 함수에 선언된 반환 타입에 허용되는 입력 형식의 문자열이면 무엇이든 받아들입니다.

이 동작이 특정한 경우에 불편하면 `bool` 값에 대해 이미 설명한 것처럼 트랜스폼을 사용하여 개선할 수 있습니다. PostgreSQL 배포판에는 트랜스폼 모듈의 예가 여러 개 포함되어 있습니다.

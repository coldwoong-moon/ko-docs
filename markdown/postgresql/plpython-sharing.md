<!-- 원문: https://www.postgresql.org/docs/19/plpython-sharing.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 44.3. 데이터 공유하기 {#PLPYTHON-SHARING}

전역 딕셔너리 `SD`를 사용하여 한 세션 안에서 같은 함수를 반복해서 호출하는 사이에 비공개 데이터를 저장할 수 있습니다. 각 PL/Python 함수에는 자체 `SD` 인스턴스가 있으며, 예외로 트리거 함수의 경우에는 트리거가 걸린 릴레이션마다 함수당 하나의 `SD` 인스턴스가 있습니다.

전역 딕셔너리 `GD`는 한 세션 안의 모든 PL/Python 함수가 사용할 수 있는 공개 데이터입니다. 주의해서 사용하세요.

각 함수는 Python 인터프리터에서 자체 실행 환경을 가지므로, `myfunc`의 전역 데이터와 함수 인수는 `myfunc2`에서 사용할 수 없습니다. 위에서 언급한 대로 `GD` 딕셔너리의 데이터는 예외입니다.

<!-- 원문: https://www.postgresql.org/docs/19/color-which.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# N.2. 색 구성하기 {#COLOR-WHICH}

실제로 사용할 색상은 환경 변수 `PG_COLORS`(복수형임에 유의)로 구성합니다. 값은 콜론으로 구분된 `key=value` 쌍의 목록입니다. 키는 색상을 무엇에 사용할지 지정합니다. 값은 SGR(Select Graphic Rendition) 명세이며, 터미널이 이를 해석합니다.

현재 다음 키를 사용합니다.

`error`
:   오류 메시지의 "error" 텍스트를 강조하는 데 사용합니다

`warning`
:   경고 메시지의 "warning" 텍스트를 강조하는 데 사용합니다

`note`
:   해당 메시지의 "detail"과 "hint" 텍스트를 강조하는 데 사용합니다

`locus`
:   메시지의 위치 정보(예: 프로그램 이름과 파일 이름)를 강조하는 데 사용합니다

기본값은 `error=01;31:warning=01;35:note=01;36:locus=01`입니다(`01;31` = 굵은 빨간색, `01;35` = 굵은 자홍색, `01;36` = 굵은 청록색, `01` = 굵은 기본 색상).

!!! tip "Tip"

    이 색상 지정 형식은 GCC, GNU coreutils, GNU grep 같은 다른 소프트웨어 패키지에서도 사용합니다.

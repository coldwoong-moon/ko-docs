<!-- 원문: https://www.postgresql.org/docs/19/ecpg-develop.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 34.17. 내부 구조 {#ECPG-DEVELOP}

이 절에서는 ECPG가 내부적으로 어떻게 동작하는지 설명합니다. 이 정보는 때때로 사용자가 ECPG 사용법을 이해하는 데 도움이 될 수 있습니다.

`ecpg`가 출력에 쓰는 처음 네 줄은 고정된 줄입니다. 두 줄은 주석이고, 두 줄은 라이브러리와 연동하는 데 필요한 include 줄입니다. 그런 다음 전처리기는 파일을 읽으면서 출력을 씁니다. 보통은 모든 것을 그대로 출력으로 내보냅니다.

`EXEC SQL` 문을 보면 개입하여 변경합니다. 명령은 `EXEC SQL`로 시작하고 `;`으로 끝납니다. 그 사이의 모든 것은 SQL 문으로 취급되며 변수 치환을 위해 구문 분석됩니다.

변수 치환은 심볼이 콜론(`:`)으로 시작할 때 일어납니다. 앞서 `EXEC SQL DECLARE` 섹션 안에서 선언한 변수 중에서 그 이름의 변수를 찾습니다.

라이브러리에서 가장 중요한 함수는 대부분의 명령을 실행하는 `ECPGdo`입니다. 이 함수는 가변 개수의 인수를 받습니다. 인수는 쉽게 50개 정도까지 늘어날 수 있으며, 어떤 플랫폼에서도 이것이 문제가 되지 않기를 바랍니다.

인수는 다음과 같습니다.

<a id="ECPG-DEVELOP-LINE-NUMBER"></a>줄 번호
:   원래 줄의 줄 번호이며, 오류 메시지에만 사용됩니다.

<a id="ECPG-DEVELOP-STRING"></a>문자열
:   실행할 SQL 명령입니다. 입력 변수, 즉 컴파일 시점에는 알 수 없었지만 명령에 넣어야 하는 변수에 따라 수정됩니다. 변수가 들어가야 할 자리에 문자열에는 `?`가 들어 있습니다.

<a id="ECPG-DEVELOP-INPUT-VARIABLES"></a>입력 변수
:   입력 변수마다 인수 열 개가 생성됩니다. (아래를 참고하세요.)

<a id="ECPG-DEVELOP-ECPGT-EOIT"></a>`ECPGt_EOIT`
:   더 이상 입력 변수가 없음을 알려 주는 `enum`입니다.

<a id="ECPG-DEVELOP-OUTPUT-VARIABLES"></a>출력 변수
:   출력 변수마다 인수 열 개가 생성됩니다. (아래를 참고하세요.) 이 변수들은 함수가 채웁니다.

<a id="ECPG-DEVELOP-ECPGT-EORT"></a>`ECPGt_EORT`
:   더 이상 변수가 없음을 알려 주는 `enum`입니다.

SQL 명령의 일부인 변수마다 함수는 다음과 같은 인수 열 개를 받습니다.

1.  특수 심볼로 된 타입입니다.

2.  값에 대한 포인터 또는 포인터에 대한 포인터입니다.

3.  변수가 `char` 또는 `varchar`이면 변수의 크기입니다.

4.  배열의 요소 수입니다(배열 가져오기용).

5.  배열에서 다음 요소까지의 오프셋입니다(배열 가져오기용).

6.  특수 심볼로 된 지시자 변수의 타입입니다.

7.  지시자 변수에 대한 포인터입니다.

8.  0

9.  지시자 배열의 요소 수입니다(배열 가져오기용).

10. 지시자 배열에서 다음 요소까지의 오프셋입니다(배열 가져오기용).

모든 SQL 명령이 이런 방식으로 처리되는 것은 아니라는 점에 유의하세요. 예를 들어 다음과 같은 커서 열기 문은

```text
EXEC SQL OPEN cursor;
```

출력에 복사되지 않습니다. 대신 `OPEN` 명령의 위치에 커서의 `DECLARE` 명령이 사용됩니다. 실제로 커서를 여는 것이 바로 그 명령이기 때문입니다.

다음은 `foo.pgc` 파일에 대한 전처리기의 출력을 설명하는 완전한 예제입니다(세부 내용은 전처리기의 각 버전에 따라 달라질 수 있습니다).

```text
EXEC SQL BEGIN DECLARE SECTION;
int index;
int result;
EXEC SQL END DECLARE SECTION;
...
EXEC SQL SELECT res INTO :result FROM mytable WHERE index = :index;
```

이는 다음과 같이 변환됩니다.

```text
/* Processed by ecpg (2.6.0) */
/* These two include files are added by the preprocessor */
#include <ecpgtype.h>;
#include <ecpglib.h>;

/* exec sql begin declare section */

#line 1 "foo.pgc"

 int index;
 int result;
/* exec sql end declare section */
...
ECPGdo(__LINE__, NULL, "SELECT res FROM mytable WHERE index = ?     ",
        ECPGt_int,&(index),1L,1L,sizeof(int),
        ECPGt_NO_INDICATOR, NULL , 0L, 0L, 0L, ECPGt_EOIT,
        ECPGt_int,&(result),1L,1L,sizeof(int),
        ECPGt_NO_INDICATOR, NULL , 0L, 0L, 0L, ECPGt_EORT);
#line 147 "foo.pgc"
```

(여기의 들여쓰기는 가독성을 위해 추가한 것이며 전처리기가 하는 일이 아닙니다.)

<!-- 원문: https://man7.org/linux/man-pages/man7/man-pages.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# man-pages(7)

## 이름

man-pages - Linux man 페이지 작성 규칙

## 개요

`man` \[*section*\] *title*

## 설명

이 페이지는 Linux 커널과 GNU C 라이브러리가 제공하는 사용자 공간 API를 문서화하는 Linux `man-pages` 프로젝트의 man 페이지를 작성할 때 사용해야 하는 규칙을 설명합니다. 이 프로젝트는 Linux 시스템 man 페이지의 2절에 있는 대부분의 페이지, 3절, 4절, 7절에 나오는 많은 페이지, 그리고 1절, 5절, 8절에 나오는 몇몇 페이지를 제공합니다. 이 페이지에서 설명하는 규칙은 다른 프로젝트의 man 페이지를 작성하는 저자에게도 유용할 수 있습니다.

### 매뉴얼 페이지의 절

매뉴얼의 절은 전통적으로 다음과 같이 정의됩니다.

-   **1 사용자 명령(프로그램)**

    사용자가 셸 안에서 실행할 수 있는 명령입니다.

-   **2 시스템 콜**

    커널이 수행하는 작업을 감싸는 함수입니다.

-   **3 라이브러리 호출**

    시스템 콜 래퍼를 제외한 모든 라이브러리 함수입니다(*libc* 함수의 대부분).

-   **4 특수 파일(장치)**

    커널을 통해 장치에 접근할 수 있게 하는 `/dev`에 있는 파일입니다.

-   **5 파일 형식과 구성 파일**

    사람이 읽을 수 있는 다양한 파일 형식과 구성 파일을 설명합니다.

-   **6 게임**

    시스템에서 사용할 수 있는 게임과 재미있는 작은 프로그램입니다.

-   **7 개요, 규칙 및 기타**

    다양한 주제, 규칙과 프로토콜, 문자 집합 표준, 표준 파일 시스템 배치, 그 밖의 여러 가지에 대한 개요나 설명입니다.

-   **8 시스템 관리 명령**

    [mount(8)](https://man7.org/linux/man-pages/man8/mount.8.html) 같은 명령으로, 상당수는 root만 실행할 수 있습니다.

### 매크로 패키지

새 매뉴얼 페이지는 [man(7)](https://man7.org/linux/man-pages/man7/man.7.html)에 설명된 `groff an.tmac` 패키지를 사용해 마크업해야 합니다. 이 선택은 주로 일관성을 위한 것입니다. 기존 Linux 매뉴얼 페이지의 압도적 다수가 이 매크로를 사용해 마크업되어 있습니다.

### 소스 파일 배치 규칙

가능한 한 소스 코드의 줄 길이를 약 75자 이하로 제한해 주세요. 이렇게 하면 패치를 본문에 포함해 제출할 때 일부 메일 클라이언트에서 줄이 바뀌는 것을 피하는 데 도움이 됩니다.

### 제목 줄

man 페이지의 첫 번째 명령은 `TH` 명령이어야 합니다.

`.TH` *title section date source manual*

명령의 인수는 다음과 같습니다.

-   *title*

    모두 대문자로 쓴 man 페이지의 제목입니다(예: `MAN-PAGES`).

-   *section*

    man 페이지를 배치할 절 번호입니다(예: `7`).

-   *date*

    man 페이지에 마지막으로 사소하지 않은 변경이 이루어진 날짜입니다. (`man-pages` 프로젝트 안에서는 이 타임스탬프에 필요한 갱신을 스크립트가 자동으로 처리하므로, 패치의 일부로 직접 갱신할 필요가 없습니다.) 날짜는 YYYY-MM-DD 형식으로 써야 합니다.

-   *source*

    명령, 함수 또는 시스템 콜의 출처입니다.

    1절과 8절에 있는 소수의 `man-pages` 페이지에는 아마도 `GNU`라고만 쓰면 됩니다.

    시스템 콜에는 *Linux*라고만 씁니다. (이전에는 매뉴얼 페이지를 작성하거나 확인하는 데 사용한 커널의 버전 번호를 쓰는 관행이 있었습니다. 하지만 이는 일관되게 지켜진 적이 없으므로, 버전 번호를 포함하지 않는 것보다 나빴을 것입니다. 앞으로는 버전 번호를 포함하지 마세요.)

    glibc나 다른 일반적인 GNU 라이브러리에 속하는 라이브러리 호출에는 *GNU C Library*, `GNU` 또는 빈 문자열을 사용합니다.

    4절 페이지에는 *Linux*를 사용합니다.

    확실하지 않은 경우에는 *Linux*나 `GNU`라고만 씁니다.

-   *manual*

    매뉴얼의 제목입니다(예: `man-pages` 패키지의 2절과 3절 페이지에는 `Linux Programmer's Manual`을 사용합니다).

### 매뉴얼 페이지 안의 절

아래 목록은 관례적이거나 권장되는 절을 보여 줍니다. 대부분의 매뉴얼 페이지는 최소한 `강조 표시된` 절을 포함해야 합니다. 새 매뉴얼 페이지의 절은 목록에 나온 순서대로 배치하세요.

| `NAME` |  |
| --- | --- |
| `SYNOPSIS` |  |
| CONFIGURATION | \[보통 4절에만\] |
| `DESCRIPTION` |  |
| OPTIONS | \[보통 1절, 8절에만\] |
| EXIT STATUS | \[보통 1절, 8절에만\] |
| RETURN VALUE | \[보통 2절, 3절에만\] |
| ERRORS | \[일반적으로 2절, 3절에만\] |
| ENVIRONMENT |  |
| FILES |  |
| VERSIONS | \[보통 2절, 3절에만\] |
| ATTRIBUTES | \[보통 2절, 3절에만\] |
| CONFORMING TO |  |
| NOTES |  |
| BUGS |  |
| EXAMPLES |  |
| AUTHORS | \[권장하지 않음\] |
| REPORTING BUGS | \[man-pages에서는 사용하지 않음\] |
| COPYRIGHT | \[man-pages에서는 사용하지 않음\] |
| `SEE ALSO` |  |

*전통적인 제목이 적용되는 곳에서는*, *그 제목을 사용해 주세요*. 이런 일관성은 정보를 이해하기 쉽게 만들 수 있습니다. 꼭 필요하다면, 이해하기 쉬워지는 경우에 자신만의 제목을 만들 수 있습니다(이는 특히 4절과 5절의 페이지에 유용할 수 있습니다). 하지만 그렇게 하기 전에, 전통적인 제목을 사용하고 그 절 안에 하위 절(`.SS`)을 두는 방법을 쓸 수 있는지 고려하세요.

다음 목록은 위의 각 절에 들어가는 내용을 자세히 설명합니다.

-   `NAME`

    이 매뉴얼 페이지의 이름입니다.

    `.SH NAME` 명령 뒤에 와야 하는 줄에 대한 중요한 세부 사항은 [man(7)](https://man7.org/linux/man-pages/man7/man.7.html)을 참고하세요. 이 줄의 모든 단어("\\-" 바로 뒤에 오는 단어 포함)는 영어나 기술 용어의 관례에서 달리 요구하는 경우를 제외하고 소문자여야 합니다.

-   `SYNOPSIS`

    명령이나 함수의 인터페이스에 대한 간략한 요약입니다.

    명령의 경우 명령과 그 인수(옵션 포함)의 구문을 보여 줍니다. 그대로 입력하는 텍스트에는 굵은 글꼴을, 대체 가능한 인수를 나타내는 데에는 기울임 글꼴을 사용합니다. 대괄호(\[\])는 선택적 인수를 감싸고, 세로 막대(\|)는 선택지를 구분하며, 줄임표(...)는 반복할 수 있습니다. 함수의 경우 필요한 데이터 선언이나 `#include` 지시문을 보여 주고 그 뒤에 함수 선언을 보여 줍니다.

    헤더 파일에서 함수(또는 변수)의 선언을 얻기 위해 기능 테스트 매크로를 정의해야 하는 경우, SYNOPSIS는 [feature_test_macros(7)](https://man7.org/linux/man-pages/man7/feature_test_macros.7.html)에 설명된 대로 이를 나타내야 합니다.

-   `CONFIGURATION`

    장치의 구성 세부 사항입니다.

    이 절은 보통 4절 페이지에만 나옵니다.

-   `DESCRIPTION`

    프로그램, 함수 또는 형식이 하는 일에 대한 설명입니다.

    파일 및 표준 입력과 어떻게 상호 작용하는지, 표준 출력이나 표준 오류에 무엇을 만들어 내는지 논의합니다. 인터페이스를 이해하는 데 꼭 필요한 경우가 아니면 내부 구조와 구현 세부 사항은 생략합니다. 일반적인 경우를 설명하고, 프로그램의 명령줄 옵션에 대한 정보에는 `OPTIONS` 절을 사용합니다.

    시스템 콜이나 라이브러리 함수의 새 동작이나 새 플래그를 설명할 때는, 변경을 도입한 커널이나 C 라이브러리의 버전을 주의해서 적으세요. 플래그에 대해 이 정보를 적는 권장 방법은 다음 형식으로 `.TP` 목록의 일부로 적는 것입니다(여기서는 새 시스템 콜 플래그의 경우).

    -   `XYZ_FLAG`(Linux 3.7부터)

        플래그의 설명...

    버전 정보를 포함하면 오래된 커널이나 C 라이브러리 버전을 사용할 수밖에 없는 사용자(예: 임베디드 시스템에서 일반적임)에게 특히 유용합니다.

-   `OPTIONS`

    프로그램이 받는 명령줄 옵션과 그 옵션이 프로그램의 동작을 어떻게 바꾸는지에 대한 설명입니다.

    이 절은 1절과 8절 매뉴얼 페이지에만 나와야 합니다.

-   `EXIT STATUS`

    프로그램의 가능한 종료 상태 값과 그 값이 반환되는 조건의 목록입니다.

    이 절은 1절과 8절 매뉴얼 페이지에만 나와야 합니다.

-   `RETURN VALUE`

    2절과 3절 페이지의 경우, 이 절은 라이브러리 루틴이 호출자에게 반환하는 값과 그 값이 반환되는 조건의 목록을 제공합니다.

-   `ERRORS`

    2절과 3절 매뉴얼 페이지의 경우, 오류가 발생했을 때 `errno`에 저장될 수 있는 값과 오류 원인에 대한 정보의 목록입니다.

    서로 다른 여러 조건이 같은 오류를 발생시키는 경우, 권장되는 방법은 각 조건에 대해 (오류 이름을 중복해서) 별도의 목록 항목을 만드는 것입니다. 이렇게 하면 각각의 조건이 명확해지고, 목록을 읽기 쉬워질 수 있으며, 메타정보(예: 조건이 처음 적용된 커널 버전 번호)를 조건별로 더 쉽게 표시할 수 있습니다.

    *오류 목록은 알파벳순이어야 합니다*.

-   `ENVIRONMENT`

    프로그램이나 함수에 영향을 주는 모든 환경 변수와 그 영향의 목록입니다.

-   `FILES`

    구성 파일, 시작 파일, 프로그램이 직접 작업하는 파일처럼 프로그램이나 함수가 사용하는 파일의 목록입니다.

    이 파일들의 전체 경로 이름을 제공하고, 설치 과정에서 사용자의 선호에 맞게 디렉터리 부분을 수정하세요. 많은 프로그램의 기본 설치 위치는 `/usr/local`이므로, 기본 매뉴얼 페이지는 `/usr/local`을 기준으로 사용해야 합니다.

-   `ATTRIBUTES`

    이 페이지에 문서화된 함수의 다양한 속성에 대한 요약입니다. 자세한 내용은 [attributes(7)](https://man7.org/linux/man-pages/man7/attributes.7.html)를 참고하세요.

-   `VERSIONS`

    시스템 콜이나 라이브러리 함수가 등장했거나 그 동작이 크게 변경된 Linux 커널 또는 glibc 버전에 대한 간략한 요약입니다.

    일반적으로 모든 새 인터페이스는 매뉴얼 페이지에 VERSIONS 절을 포함해야 합니다. 안타깝게도 많은 기존 매뉴얼 페이지에는 이 정보가 포함되어 있지 않습니다(작성 당시 그렇게 하는 정책이 없었기 때문입니다). 이를 바로잡는 패치는 환영하지만, 새 코드를 작성하는 프로그래머의 관점에서 이 정보는 아마도 Linux 2.4 이상에서 추가된 커널 인터페이스(즉, 커널 2.2 이후의 변경)와 glibc 버전 2.1 이후에 추가된 라이브러리 함수(즉, glibc 2.0 이후의 변경)의 경우에만 중요할 것입니다.

    [syscalls(2)](https://man7.org/linux/man-pages/man2/syscalls.2.html) 매뉴얼 페이지도 다양한 시스템 콜이 처음 등장한 커널 버전에 대한 정보를 제공합니다.

-   `CONFORMING TO`

    매뉴얼 페이지에서 설명하는 함수나 명령과 관련된 표준이나 관례에 대한 설명입니다.

    다양한 표준에 사용할 권장 용어는 [standards(7)](https://man7.org/linux/man-pages/man7/standards.7.html)에 제목으로 나열되어 있습니다.

    2절이나 3절의 페이지의 경우, 이 절에는 호출이 따르는 POSIX.1 버전과 호출이 C99에 명시되어 있는지도 적어야 합니다. (호출이 SUS, SUSv2, XPG 같은 다른 표준이나 SVr4 및 4.xBSD 구현 표준에 명시되어 있었지만 현재 버전의 POSIX.1에는 없는 경우가 아니라면, 그런 표준에 대해서는 너무 걱정하지 마세요.)

    호출이 어떤 표준의 적용도 받지 않지만 다른 시스템에 흔히 존재한다면 그 시스템을 적으세요. 호출이 Linux 고유라면 그 사실을 적으세요.

    이 절이 표준의 목록만으로 구성되면(흔히 그렇습니다) 목록을 마침표('.')로 끝내세요.

-   `NOTES`

    기타 참고 사항입니다.

    2절과 3절 man 페이지에서는 *Linux Notes*와 *Glibc Notes*라는 이름의 하위 절(`SS`)을 포함하는 것이 유용할 수 있습니다.

    2절에서는 시스템 콜에 대한 C 라이브러리 래퍼 함수와 커널이 제공하는 원시 시스템 콜 인터페이스의 차이(있는 경우)를 설명하는 참고 사항을 구분하기 위해 `C library/kernel differences`라는 제목을 사용하세요.

-   `BUGS`

    제한 사항, 알려진 결함이나 불편한 점, 그 밖의 의심스러운 동작의 목록입니다.

-   `EXAMPLES`

    이 함수, 파일 또는 명령의 사용법을 보여 주는 하나 이상의 예입니다.

    예제 프로그램 작성에 대한 자세한 내용은 아래의 *예제 프로그램*을 참고하세요.

-   `AUTHORS`

    문서나 프로그램 저자의 목록입니다.

    **AUTHORS 절의 사용은 강력히 권장하지 않습니다**. 일반적으로 모든 페이지를 (시간이 지나면서 많아질 수 있는) 저자 목록으로 어지럽히지 않는 편이 낫습니다. 페이지를 작성하거나 크게 수정했다면 소스 파일에 저작권 고지를 주석으로 추가하세요. 장치 드라이버의 저자이고 버그를 보고할 주소를 포함하고 싶다면 BUGS 절에 두세요.

-   `REPORTING BUGS`

    `man-pages` 프로젝트는 매뉴얼 페이지에 REPORTING BUGS 절을 사용하지 않습니다. 버그 보고에 대한 정보는 대신 스크립트가 생성하는 COLOPHON 절에서 제공합니다. 하지만 여러 프로젝트에서 REPORTING BUGS 절을 사용합니다. 이 절은 페이지의 하단 가까이에 두는 것이 좋습니다.

-   `COPYRIGHT`

    `man-pages` 프로젝트는 매뉴얼 페이지에 COPYRIGHT 절을 사용하지 않습니다. 저작권 정보는 대신 페이지 소스에 유지됩니다. 이 절이 있는 페이지에서는 페이지의 하단 가까이, SEE ALSO 바로 위에 두는 것이 좋습니다.

-   `SEE ALSO`

    쉼표로 구분한 관련 man 페이지의 목록이며, 그 뒤에 다른 관련 페이지나 문서가 올 수 있습니다.

    목록은 절 번호순으로, 그다음 이름의 알파벳순으로 정렬해야 합니다. 이 목록은 마침표로 끝내지 마세요.

    SEE ALSO 목록에 긴 매뉴얼 페이지 이름이 많이 들어 있으면, 출력의 시각적 결과를 개선하기 위해 `.ad l`(오른쪽을 맞추지 않음)과 `.nh`(하이픈으로 나누지 않음) 지시문을 사용하는 것이 유용할 수 있습니다. 단어 앞에 문자열 "\\%"를 두면 개별 페이지 이름이 하이픈으로 나뉘는 것을 막을 수 있습니다.

    FOSS 프로젝트와 그 문서의 분산되고 자율적인 특성을 고려하면, SEE ALSO 절에 다른 프로젝트가 제공하는 매뉴얼 페이지에 대한 참조를 포함하는 것이 때로는 필요하고 많은 경우 바람직합니다.

## 서식과 표현 규칙

다음 하위 절에서는 `man-pages` 프로젝트 페이지의 여러 절에서 권장하는 서식과 표현 규칙의 세부 사항을 설명합니다.

### SYNOPSIS

함수 프로토타입을 `.nf`/`.fi` 쌍으로 감싸 줄이 채워지는 것을 막으세요.

일반적으로 SYNOPSIS에 함수 프로토타입이 둘 이상 나오는 경우, 프로토타입을 빈 줄로 구분하지 *않아야* 합니다. 하지만 다음 경우에는 (`.PP`를 사용해) 빈 줄을 추가할 수 있습니다.

-   긴 함수 프로토타입 목록을 관련된 그룹으로 나누는 경우(예: [list(3)](https://man7.org/linux/man-pages/man3/list.3.html) 참고)

-   가독성을 개선할 수 있는 다른 경우

SYNOPSIS에서 긴 함수 프로토타입은 다음 줄로 이어 써야 할 수 있습니다. 이어지는 줄은 다음 규칙에 따라 들여씁니다.

1.  이어 써야 하는 프로토타입이 하나뿐이면, 페이지를 고정폭 글꼴 장치(예: xterm)에서 렌더링할 때 이어지는 줄이 윗줄의 인수 목록 시작 위치 바로 아래에서 시작하도록 정렬합니다. (예외: 함수 프로토타입이 매우 길어서 이어지는 줄이 매우 길어지거나 또 다른 이어지는 줄이 필요해지는 것을 막기 위해 필요하면 들여쓰기를 조정할 수 있습니다.) 예는 다음과 같습니다.

```c
int tcsetattr(int fd, int optional_actions,
              const struct termios *termios_p);
```

2.  하지만 SYNOPSIS의 여러 함수에 이어지는 줄이 필요하고 함수 이름의 길이가 서로 다르면, 모든 이어지는 줄이 같은 열에서 시작하도록 정렬합니다. 이렇게 하면 PDF 출력에서 더 보기 좋게 렌더링됩니다(SYNOPSIS는 공백이 대부분의 문자보다 좁게 렌더링되는 가변 폭 글꼴을 사용하기 때문입니다). 예는 다음과 같습니다.

```c
int getopt(int argc, char * const argv[],
           const char *optstring);
int getopt_long(int argc, char * const argv[],
           const char *optstring,
           const struct option *longopts, int *longindex);
```

### RETURN VALUE

`errno`가 설정되는 방식을 설명하는 데 권장되는 표현은 "`errno` is set to indicate the error" 또는 이와 비슷한 것입니다. 이 표현은 POSIX.1과 FreeBSD에서 모두 사용하는 표현과 일치합니다.

### ATTRIBUTES

다음 사항에 유의하세요.

-   이 절의 표를 `.ad l`/`.ad` 쌍으로 감싸 텍스트 채우기를 비활성화하고, `.nh`/`.hy` 쌍으로 감싸 하이픈 넣기를 비활성화합니다.

-   열 중 하나(보통 첫 번째 열이지만, 마지막 열에 텍스트가 많으면 경우에 따라 마지막 열)에 *lbx* 기술을 사용해 표가 페이지의 전체 폭을 차지하게 합니다.

-   표 셀을 여러 줄로 나눌 수 있도록 `T{`/`T}` 매크로 쌍을 자유롭게 사용합니다(페이지가 때로는 80열보다 좁은 폭으로 렌더링될 수 있다는 점도 염두에 두세요).

위의 모든 사항에 대한 예는 여러 페이지의 소스 코드를 참고하세요.

## 스타일 가이드

다음 하위 절에서는 `man-pages` 프로젝트에서 권장하는 스타일을 설명합니다. 아래에서 다루지 않는 세부 사항은 보통 Chicago Manual of Style이 좋은 참고 자료입니다. 프로젝트 소스 트리에서 기존 용례를 grep으로 찾아보기도 하세요.

### 성 중립적 언어 사용

가능한 한 man 페이지의 텍스트에는 성 중립적 언어를 사용하세요. "they"("them", "themself", "their")를 성 중립적 단수 대명사로 사용하는 것은 허용됩니다.

### 명령을 설명하는 매뉴얼 페이지의 서식 규칙

명령을 설명하는 매뉴얼 페이지(일반적으로 1절과 8절)에서 인수는 *SYNOPSIS 절에서도* 항상 기울임 글꼴로 지정합니다.

명령의 이름과 그 옵션은 항상 굵은 글꼴로 서식을 지정해야 합니다.

### 함수를 설명하는 매뉴얼 페이지의 서식 규칙

함수를 설명하는 매뉴얼 페이지(일반적으로 2절과 3절)에서 인수는 함수의 나머지 부분을 굵은 글꼴로 지정하는 *SYNOPSIS 절에서도* 항상 기울임 글꼴로 지정합니다.

`int myfunction(int` `argc``, char **``argv``);`

변수 이름은 인수 이름과 마찬가지로 기울임 글꼴로 지정해야 합니다.

현재 매뉴얼 페이지의 주제에 대한 모든 참조는 이름을 굵은 글꼴로 쓰고 그 뒤에 로만(일반) 글꼴의 괄호 한 쌍을 붙여 써야 합니다. 예를 들어 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) man 페이지에서 그 페이지의 주제에 대한 참조는 `fcntl()`로 씁니다. 소스 파일에서 이를 쓰는 권장 방법은 다음과 같습니다.

```text
.BR fcntl ()
```

("\\fB...\\fP()"를 사용하는 대신 이 형식을 사용하면 man 페이지 소스 파일을 구문 분석하는 도구를 작성하기가 더 쉬워집니다.)

### 의미 단위 줄바꿈 사용

매뉴얼 페이지의 소스에서 새 문장은 새 줄에서 시작하고, 긴 문장은 절이 나뉘는 곳(쉼표, 세미콜론, 콜론 등)에서 줄을 나눠야 합니다. "의미 단위 줄바꿈(semantic newlines)"이라고도 하는 이 규칙을 따르면, 흔히 개별 문장이나 문장의 절 수준에서 이루어지는 패치의 효과를 보기가 더 쉬워집니다.

### 서식 규칙(일반)

문단은 적절한 표시(보통 `.PP` 또는 `.IP`)로 구분해야 합니다. 빈 줄을 사용해 문단을 구분하지 *마세요*. 일부 출력 형식(예: PostScript와 PDF)에서 렌더링이 좋지 않게 됩니다.

파일 이름(경로 이름이든 헤더 파일에 대한 참조든)은 항상 기울임 글꼴로 씁니다(예: `<stdio.h>`). 단, SYNOPSIS 절에서는 포함되는 파일을 굵은 글꼴로 씁니다(예: `#include <stdio.h>`). 표준 헤더 파일 포함을 언급할 때는 일반적인 C 방식으로 꺾쇠괄호로 감싼 헤더 파일을 지정하세요(예: `<stdio.h>`).

보통 대문자인 특수 매크로는 굵은 글꼴로 씁니다(예: `MAXINT`). 예외: NULL은 굵게 쓰지 마세요.

오류 코드의 목록을 열거할 때 코드는 굵은 글꼴로 씁니다(이 목록에는 보통 `.TP` 매크로를 사용합니다).

완전한 명령이 길면, 명령 앞뒤에 빈 줄을 두고 들여쓴 별도의 줄로 써야 합니다. 예를 들면 다음과 같습니다.

```text
man 7 man-pages
```

명령이 짧으면 `man 7 man-pages`처럼 기울임 글꼴로 본문에 포함할 수 있습니다. 이 경우 명령의 적절한 곳에 줄바꿈 없는 공백("\\ ")을 사용하는 것이 좋을 수 있습니다. 명령 옵션은 기울임 글꼴로 써야 합니다(예: `-l`).

표현식은 들여쓴 별도의 줄에 쓰지 않는 경우 기울임 글꼴로 지정해야 합니다. 이때도 표현식이 일반 텍스트 안에 들어 있으면 줄바꿈 없는 공백을 사용하는 것이 적절할 수 있습니다.

예제 셸 세션을 보여 줄 때 사용자 입력은 굵은 글꼴로 서식을 지정해야 합니다. 예를 들면 다음과 같습니다.

```text
$ date
Thu Jul  7 13:01:27 CEST 2016
```

다른 man 페이지에 대한 모든 참조는 이름을 굵은 글꼴로 쓰고, 그 뒤에 구분하는 공백 없이 로만(일반) 글꼴의 절 번호를 *항상* 붙여 써야 합니다(예: [intro(2)](https://man7.org/linux/man-pages/man2/intro.2.html)). 소스 파일에서 이를 쓰는 권장 방법은 다음과 같습니다.

```text
.BR intro (2)
```

(상호 참조에 절 번호를 포함하면 [man2html(1)](https://man7.org/linux/man-pages/man1/man2html.1.html) 같은 도구가 제대로 하이퍼링크된 페이지를 만들 수 있습니다.)

제어 문자는 따옴표 없이 굵은 글꼴로 써야 합니다. 예: `^X`.

### 철자

릴리스 2.59부터 `man-pages`는 미국식 철자 규칙을 따릅니다(이전에는 영국식과 미국식 철자가 무작위로 섞여 있었습니다). 모든 새 페이지와 패치는 이 규칙에 따라 작성해 주세요.

잘 알려진 철자 차이 외에도 주의해야 할 몇 가지 미묘한 점이 있습니다.

-   미국 영어는 영국식 형태인 "backwards", "upwards", "towards" 등보다 "backward", "upward", "toward" 등의 형태를 사용하는 경향이 있습니다.

-   "acknowledgement"와 "acknowledgment"에 대해서는 의견이 나뉩니다. 미국 영어에서는 후자가 우세하지만 보편적인 용법은 아닙니다. POSIX와 BSD 라이선스는 전자의 철자를 사용합니다. Linux man-pages 프로젝트에서는 "acknowledgement"를 사용합니다.

### BSD 버전 번호

BSD 버전 번호를 쓰는 고전적인 방식은 `x.yBSD`이며, 여기서 `x.y`는 버전 번호입니다(예: 4.2BSD). `BSD 4.3` 같은 형태는 피하세요.

### 대문자 사용

하위 절("SS") 제목에서는 제목의 첫 단어를 대문자로 시작하되, 영어 용법(예: 고유 명사)이나 프로그래밍 언어의 요구 사항(예: 식별자 이름)에서 달리 요구하는 경우가 아니면 나머지는 소문자를 사용합니다. 예를 들면 다음과 같습니다.

```text
.SS Unicode under Linux
```

### 구조체 정의, 셸 세션 로그 등의 들여쓰기

구조체 정의, 셸 세션 로그 등을 본문에 포함할 때는 4칸 들여쓰고(즉, `.in +4n`과 `.in`으로 감싼 블록), `.EX`와 `EE` 매크로를 사용해 서식을 지정하고, 적절한 문단 표시(`.PP` 또는 `.IP`)로 둘러싸세요. 예를 들면 다음과 같습니다.

```c
.PP
.in +4n
.EX
int
main(int argc, char *argv[])
{
    return 0;
}
.EE
.in
.PP
```

### 권장 용어

다음 표에는 주로 페이지 사이의 일관성을 유지하기 위해 man 페이지에서 사용하도록 권장하는 용어가 나와 있습니다.

| 용어 | 사용을 피할 것 | 참고 |
| --- | --- | --- |
| bit mask | bitmask |  |
| built-in | builtin |  |
| Epoch | epoch | UNIX Epoch(00:00:00, 1 Jan 1970 UTC)의 경우 |
| filename | file name |  |
| filesystem | file system |  |
| hostname | host name |  |
| inode | i-node |  |
| lowercase | lower case, lower-case |  |
| nonzero | non-zero |  |
| pathname | path name |  |
| pseudoterminal | pseudo-terminal |  |
| privileged port | reserved port, system port |  |
| real-time | realtime, real time |  |
| run time | runtime |  |
| saved set-group-ID | saved group ID, saved set-GID |  |
| saved set-user-ID | saved user ID, saved set-UID |  |
| set-group-ID | set-GID, setgid |  |
| set-user-ID | set-UID, setuid |  |
| superuser | super user, super-user |  |
| superblock | super block, super-block |  |
| timestamp | time stamp |  |
| timezone | time zone |  |
| uppercase | upper case, upper-case |  |
| usable | useable |  |
| user space | userspace |  |
| username | user name |  |
| x86-64 | x86_64 | "uname -m" 등의 결과를 가리키는 경우는 제외 |
| zeros | zeroes |  |

아래의 *수식어로 쓰인 복합어의 하이픈 사용*에 대한 논의도 참고하세요.

### 피해야 할 용어

다음 표에는 주로 페이지 사이의 일관성을 유지하기 위해 man 페이지에서 사용을 피해야 할 용어와 권장하는 대안이 나와 있습니다.

| 피할 것 | 대신 사용할 것 | 참고 |
| --- | --- | --- |
| 32bit | 32-bit | 8-bit, 16-bit 등도 동일 |
| current process | calling process | 커널 프로그래머가 man 페이지를 작성할 때 흔히 하는 실수 |
| manpage | man page, manual page |  |
| minus infinity | negative infinity |  |
| non-root | unprivileged user |  |
| non-superuser | unprivileged user |  |
| nonprivileged | unprivileged |  |
| OS | operating system |  |
| plus infinity | positive infinity |  |
| pty | pseudoterminal |  |
| tty | terminal |  |
| Unices | UNIX systems |  |
| Unixes | UNIX systems |  |

### 상표

상표에는 올바른 철자와 대소문자를 사용하세요. 다음은 때때로 철자가 잘못 쓰이는 여러 관련 상표의 올바른 철자 목록입니다.

```text
DG/UX
HP-UX
UNIX
UnixWare
```

### NULL, NUL, 널 포인터, 널 바이트

*널 포인터*는 아무것도 가리키지 않는 포인터이며, 보통 상수 `NULL`로 나타냅니다. 반면 `NUL`은 *널 바이트*로, 값이 0인 바이트이며 C에서는 문자 상수 `'\0'`으로 표현합니다.

포인터에 권장되는 용어는 "null pointer" 또는 간단히 "NULL"입니다. "NULL pointer"라고 쓰지 마세요.

바이트에 권장되는 용어는 "null byte"입니다. "NUL"은 "NULL"과 너무 쉽게 혼동되므로 쓰지 마세요. "zero byte"와 "null character"라는 용어도 피하세요. C 문자열을 끝내는 바이트는 "the terminating null byte"라고 설명해야 합니다. 문자열은 "null-terminated"라고 설명할 수 있지만 "NUL-terminated"의 사용은 피하세요.

### 하이퍼링크

하이퍼링크에는 `.UR`/`.UE` 매크로 쌍을 사용하세요([groff_man(7)](https://man7.org/linux/man-pages/man7/groff_man.7.html) 참고). 이렇게 하면 예를 들어 다음과 같이 페이지를 렌더링할 때 웹 브라우저에서 사용할 수 있는 제대로 된 하이퍼링크가 만들어집니다.

```text
BROWSER=firefox man -H pagename
```

### e.g., i.e., etc., a.k.a. 등의 사용

일반적으로 "e.g.", "i.e.", "etc.", "cf.", "a.k.a." 같은 약어의 사용은 피하고, 적절한 완전한 표현("for example", "that is", "and so on", "compare to", "also known as")을 사용해야 합니다.

이런 약어가 허용될 수 있는 유일한 곳은 `짧은` 괄호 안의 부연입니다(e.g., 바로 이것처럼).

이런 약어에는 여기에 나온 것처럼 항상 마침표를 포함하세요. 또한 "e.g."와 "i.e." 뒤에는 항상 쉼표가 와야 합니다.

### 엠 대시

\*roff에서 엠 대시(em-dash, 원문의 이 삽입구 양쪽 끝에 나오는 글리프)를 쓰는 방법은 매크로 "\\(em"을 사용하는 것입니다. (ASCII 터미널에서 엠 대시는 일반적으로 하이픈 두 개로 렌더링되지만, 다른 조판 환경에서는 긴 줄표로 렌더링됩니다.) 엠 대시는 둘러싸는 공백 *없이* 써야 합니다.

### 수식어로 쓰인 복합어의 하이픈 사용

복합어가 수식어로 쓰이면(즉, 뒤에 오는 명사를 한정하면) 하이픈을 넣어야 합니다. 몇 가지 예는 다음과 같습니다.

```text
32-bit value
command-line argument
floating-point number
run-time check
user-space function
wide-character string
```

### multi, non, pre, re, sub 등과 함께 쓰는 하이픈

현대 영어의 일반적인 경향은 "multi", "non", "pre", "re", "sub" 등의 접두사 뒤에 하이픈을 넣지 않는 것입니다. 매뉴얼 페이지는 이런 접두사가 단순한 접미사와 함께 자연스러운 영어 구성에 사용될 때 일반적으로 이 규칙을 따라야 합니다. 다음 목록은 권장되는 형태의 몇 가지 예입니다.

```text
interprocess
multithreaded
multiprocess
nonblocking
nondefault
nonempty
noninteractive
nonnegative
nonportable
nonzero
preallocated
precreate
prerecorded
reestablished
reinitialize
rearm
reread
subcomponent
subdirectory
subsystem
```

접두사가 비표준 영어 단어, 상표, 고유 명사, 머리글자어 또는 복합어와 함께 사용될 때는 하이픈을 유지해야 합니다. 몇 가지 예는 다음과 같습니다.

```text
non-ASCII
non-English
non-NULL
non-real-time
```

마지막으로 "re-create"와 "recreate"는 서로 다른 동사이며, 아마도 원하는 것은 전자일 것이라는 점에 유의하세요.

### 최적의 글리프 생성

진짜 빼기 문자가 필요한 곳(예: -1 같은 숫자, [utf-8(7)](https://man7.org/linux/man-pages/man7/utf-8.7.html) 같은 man 페이지 상호 참조, `ls -l`처럼 앞에 대시가 있는 옵션을 쓸 때)에서는 man 페이지 소스에 다음 형식을 사용하세요.

```text
\-
```

이 지침은 코드 예제에도 적용됩니다.

진짜 빼기 기호의 사용에는 다음과 같은 목적이 있습니다.

-   ASCII 터미널이 아닌 다양한 대상, 특히 PDF와 유니코드/UTF-8을 지원하는 터미널에서 더 나은 렌더링을 제공합니다.

-   렌더링된 페이지에서 복사해 터미널에 붙여 넣었을 때 진짜 빼기 기호가 되는 글리프를 생성합니다.

ASCII, UTF-8, PDF에서 잘 렌더링되는 기울지 않은 작은따옴표를 만들려면 "\\(aq"("아포스트로피 따옴표")를 사용하세요. 예를 들면 다음과 같습니다.

```text
\(aqC\(aq
```

여기서 `C`는 따옴표로 감싼 문자입니다. 이 지침은 코드 예제에 사용하는 문자 상수에도 적용됩니다.

터미널과 PDF에서 모두 잘 렌더링되는 제대로 된 캐럿(^)이 필요하면 "\\(ha"를 사용하세요. 이는 PDF로 렌더링할 때 캐럿이 보기 좋게 렌더링되도록 코드 샘플에서 특히 필요합니다.

"~" 문자를 그대로 사용하면 PDF에서 렌더링이 좋지 않습니다. 대신 "\\(ti"를 사용하세요. 이는 PDF로 렌더링할 때 물결표가 보기 좋게 렌더링되도록 코드 샘플에서 특히 필요합니다.

### 예제 프로그램과 셸 세션

매뉴얼 페이지에는 시스템 콜이나 라이브러리 함수의 사용법을 보여 주는 예제 프로그램을 포함할 수 있습니다. 하지만 다음 사항에 유의하세요.

-   예제 프로그램은 C로 작성해야 합니다.

-   예제 프로그램은 인터페이스에 대한 텍스트 설명으로 쉽게 제공할 수 있는 것 이상을 보여 주는 경우에만 필요하고 유용합니다. 인터페이스를 호출하는 것 외에 아무 일도 하지 않는 예제 프로그램은 보통 별 쓸모가 없습니다.

-   예제 프로그램은 이상적으로 짧아야 합니다(예: 좋은 예제는 흔히 100줄 미만의 코드로 제공할 수 있습니다). 하지만 API의 사용을 제대로 설명하기 위해 더 긴 프로그램이 필요한 경우도 있습니다.

-   표현력 있는 코드를 환영합니다.

-   도움이 되는 곳에는 주석을 포함해야 합니다. 독립된 주석의 완전한 문장은 마침표로 끝내야 합니다. "태그" 주석(즉, 코드와 같은 줄에 있는 주석)에서는 일반적으로 마침표를 생략해야 합니다. 그런 주석은 어차피 완전한 문장이 아니라 짧은 구인 경우가 일반적입니다.

-   예제 프로그램은 시스템 콜과 라이브러리 함수 호출 뒤에 오류 검사를 해야 합니다.

-   예제 프로그램은 완전해야 하며, `cc -Wall`로 컴파일할 때 경고 없이 컴파일되어야 합니다.

-   가능하고 적절한 경우, 예제 프로그램은 입력(이상적으로는 명령줄 인수, 아니면 프로그램이 읽는 입력)에 따라 동작을 바꿔 실험할 수 있게 해야 합니다.

-   예제 프로그램은 4칸 들여쓰기를 사용하는 Kernighan과 Ritchie 스타일에 따라 배치해야 합니다. (소스 코드에 TAB 문자를 사용하지 마세요!) 다음 명령을 사용하면 소스 코드의 서식을 권장 스타일에 가깝게 지정할 수 있습니다.

    ```text
    indent -npro -kr -i4 -ts4 -sob -l72 -ss -nut -psl prog.c
    ```

-   일관성을 위해 모든 예제 프로그램은 다음 중 하나를 사용해 종료해야 합니다.

    ```text
    exit(EXIT_SUCCESS);
    exit(EXIT_FAILURE);
    ```

    프로그램을 종료하는 데 다음 형식은 사용하지 마세요.

    ```text
    exit(0);
    exit(1);
    return n;
    ```

-   프로그램 소스 코드 앞에 긴 설명 텍스트가 있으면, 다음과 같이 *Program source*라는 하위 절 제목으로 소스 코드를 구분하세요.

    ```text
    .SS Program source
    ```

    설명 텍스트에 셸 세션 로그가 포함되어 있으면 항상 이렇게 하세요.

프로그램이나 다른 시스템 기능의 사용법을 보여 주는 셸 세션 로그를 포함하는 경우에는 다음과 같이 하세요.

-   세션 로그를 소스 코드 목록 위에 둡니다.

-   세션 로그를 4칸 들여씁니다.

-   사용자 입력 텍스트를 굵게 표시해 시스템이 생성한 출력과 구분합니다.

예제 프로그램이 어떤 모습이어야 하는지에 대한 몇 가지 예는 [wait(2)](wait.2.md)와 [pipe(2)](https://man7.org/linux/man-pages/man2/pipe.2.html)를 참고하세요.

## 예제

`man-pages` 패키지의 man 페이지가 어떤 모습이어야 하는지에 대한 표준적인 예는 [pipe(2)](https://man7.org/linux/man-pages/man2/pipe.2.html)와 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 참고하세요.

## 함께 보기

[man(1)](https://man7.org/linux/man-pages/man1/man.1.html), [man2html(1)](https://man7.org/linux/man-pages/man1/man2html.1.html), [attributes(7)](https://man7.org/linux/man-pages/man7/attributes.7.html), [groff(7)](https://man7.org/linux/man-pages/man7/groff.7.html), [groff_man(7)](https://man7.org/linux/man-pages/man7/groff_man.7.html), [man(7)](https://man7.org/linux/man-pages/man7/man.7.html), [mdoc(7)](https://man7.org/linux/man-pages/man7/mdoc.7.html)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
man-pages(7) 2021-03-22
https://man7.org/linux/man-pages/man7/man-pages.7.html

(C) Copyright 1992-1999 Rickard E. Faith and David A. Wheeler
(faith@cs.unc.edu and dwheeler@ida.org)
and (C) Copyright 2007 Michael Kerrisk <mtk.manpages@gmail.com>

%%%LICENSE_START(VERBATIM)
Permission is granted to make and distribute verbatim copies of this
manual provided the copyright notice and this permission notice are
preserved on all copies.

Permission is granted to copy and distribute modified versions of this
manual under the conditions for verbatim copying, provided that the
entire resulting derived work is distributed under the terms of a
permission notice identical to this one.

Since the Linux kernel and libraries are constantly changing, this
manual page may be incorrect or out-of-date.  The author(s) assume no
responsibility for errors or omissions, or for damages resulting from
the use of the information contained herein.  The author(s) may not
have taken the same level of care in the production of this manual,
which is licensed free of charge, as they might when working
professionally.

Formatted or processed versions of this manual, if unaccompanied by
the source, must acknowledge the copyright and authors of this work.
%%%LICENSE_END

2007-05-30 created by mtk, using text from old man.7 plus
rewrites and additional text.
```

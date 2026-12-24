<!-- 원문: https://man7.org/linux/man-pages/man7/environ.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# environ(7)

## 이름

environ - 사용자 환경

## 개요

```c
extern char **environ;
```

## 설명

변수 `environ`은 "환경"이라고 하는, 문자열을 가리키는 포인터의 배열을 가리킵니다. 이 배열의 마지막 포인터 값은 NULL입니다. 이 문자열 배열은 새 프로그램이 시작될 때 [execve(2)](execve.2.md) 호출을 통해 프로세스에 제공됩니다. [fork(2)](fork.2.md)로 자식 프로세스가 만들어지면 자식은 부모 환경의 *사본*을 상속합니다.

관례상 `environ`의 문자열은 "*name*`=`*value*" 형식입니다. 이름은 대소문자를 구분하며 "`=`" 문자를 포함할 수 없습니다. 값은 문자열로 표현할 수 있는 모든 것이 될 수 있습니다. 이름과 값에는 널 바이트('\\0')가 포함될 수 없습니다. 널 바이트는 문자열을 끝내는 것으로 간주되기 때문입니다.

[sh(1)](https://man7.org/linux/man-pages/man1/sh.1.html)에서는 *export* 명령으로, [csh(1)](https://man7.org/linux/man-pages/man1/csh.1.html)를 사용한다면 *setenv* 명령으로 셸의 환경에 환경 변수를 넣을 수 있습니다.

셸의 초기 환경은 여러 방식으로 채워집니다. 예를 들어 ([pam(8)](https://man7.org/linux/man-pages/man8/pam.8.html)을 사용하는 시스템에서) 로그인할 때 모든 사용자에 대해 [pam_env(8)](https://man7.org/linux/man-pages/man8/pam_env.8.html)가 처리하는 `/etc/environment`의 정의가 있습니다. 또한 시스템 전체의 `/etc/profile` 스크립트와 사용자별 초기화 스크립트 같은 여러 셸 초기화 스크립트에 셸의 환경에 변수를 추가하는 명령이 포함될 수 있습니다. 자세한 내용은 선호하는 셸의 매뉴얼 페이지를 참고하세요.

Bourne 스타일 셸은 다음 구문을 지원합니다.

```text
NAME=value command
```

이 구문은 *command*를 실행하는 프로세스의 범위에서만 환경 변수 정의를 만듭니다. *command* 앞에 공백으로 구분된 여러 변수 정의가 올 수 있습니다.

[exec(3)](https://man7.org/linux/man-pages/man3/exec.3.html) 시점에 인수를 환경에 넣을 수도 있습니다. C 프로그램은 [getenv(3)](https://man7.org/linux/man-pages/man3/getenv.3.html), [putenv(3)](https://man7.org/linux/man-pages/man3/putenv.3.html), [setenv(3)](https://man7.org/linux/man-pages/man3/setenv.3.html), [unsetenv(3)](https://man7.org/linux/man-pages/man3/unsetenv.3.html) 함수를 사용해 자신의 환경을 조작할 수 있습니다.

다음은 시스템에서 일반적으로 볼 수 있는 환경 변수의 목록입니다. 이 목록은 완전하지 않으며, 일반 사용자가 일상적으로 볼 수 있는 흔한 변수만 포함합니다. 특정 프로그램이나 라이브러리 함수에 고유한 환경 변수는 해당 매뉴얼 페이지의 "환경" 절에 문서화되어 있습니다.

-   `USER`

    로그인한 사용자의 이름입니다(일부 BSD 계열 프로그램에서 사용). 로그인할 때 설정됩니다. 아래의 "참고 사항" 절을 참고하세요.

-   `LOGNAME`

    로그인한 사용자의 이름입니다(일부 System-V 계열 프로그램에서 사용). 로그인할 때 설정됩니다. 아래의 "참고 사항" 절을 참고하세요.

-   `HOME`

    사용자의 로그인 디렉터리입니다. 로그인할 때 설정됩니다. 아래의 "참고 사항" 절을 참고하세요.

-   `LANG`

    `LC_ALL`이나 `LC_COLLATE`, `LC_CTYPE`, `LC_MESSAGES`, `LC_MONETARY`, `LC_NUMERIC`, `LC_TIME` 같은 더 구체적인 환경 변수로 재정의되지 않았을 때 로캘 카테고리에 사용할 로캘의 이름입니다(`LC_*` 환경 변수에 대한 자세한 내용은 [locale(7)](https://man7.org/linux/man-pages/man7/locale.7.html)을 참고하세요).

-   `PATH`

    단순한 파일 이름(즉, 슬래시가 없는 경로 이름)으로 지정된 실행 파일을 검색할 때 [sh(1)](https://man7.org/linux/man-pages/man1/sh.1.html)와 다른 많은 프로그램이 사용하는 디렉터리 접두사의 목록입니다. 접두사는 콜론(`:`)으로 구분됩니다. 실행 권한이 있는 파일을 찾을 때까지 접두사, 슬래시, 파일 이름을 이어 붙여 만든 경로 이름을 확인하면서 접두사 목록을 처음부터 끝까지 검색합니다.

    레거시 기능으로, 길이가 0인 접두사(인접한 콜론 두 개, 또는 맨 앞이나 맨 끝의 콜론으로 지정)는 현재 작업 디렉터리를 의미하는 것으로 해석됩니다. 하지만 이 기능의 사용은 권장되지 않으며, POSIX는 표준을 따르는 애플리케이션이 현재 작업 디렉터리를 지정할 때 명시적인 경로 이름(예: `.`)을 사용해야 한다고 언급합니다.

    `PATH`와 비슷하게, 일부 셸이 디렉터리 변경 명령의 대상을 찾는 데 사용하는 `CDPATH`, [man(1)](https://man7.org/linux/man-pages/man1/man.1.html)이 매뉴얼 페이지를 찾는 데 사용하는 `MANPATH` 등이 있습니다.

-   `PWD`

    현재 작업 디렉터리입니다. 일부 셸이 설정합니다.

-   `SHELL`

    사용자 로그인 셸의 절대 경로 이름입니다. 로그인할 때 설정됩니다. 아래의 "참고 사항" 절을 참고하세요.

-   `TERM`

    출력을 준비할 터미널 유형입니다.

-   `PAGER`

    텍스트 파일을 표시하는 데 사용자가 선호하는 유틸리티입니다. `sh -c` 명령의 명령 문자열 피연산자로 사용할 수 있는 모든 문자열이 유효합니다. `PAGER`가 널이거나 설정되어 있지 않으면, 페이저를 실행하는 애플리케이션은 기본적으로 [less(1)](https://man7.org/linux/man-pages/man1/less.1.html)나 [more(1)](https://man7.org/linux/man-pages/man1/more.1.html) 같은 프로그램을 사용합니다.

-   `EDITOR`/`VISUAL`

    텍스트 파일을 편집하는 데 사용자가 선호하는 유틸리티입니다. `sh -c` 명령의 명령 문자열 피연산자로 사용할 수 있는 모든 문자열이 유효합니다.

많은 프로그램과 라이브러리 루틴의 동작이 특정 환경 변수의 존재 여부나 값에 영향을 받는다는 점에 유의하세요. 예를 들면 다음과 같습니다.

-   `LANG`, `LANGUAGE`, `NLSPATH`, `LOCPATH`, `LC_ALL`, `LC_MESSAGES` 등의 변수는 로캘 처리에 영향을 줍니다. [catopen(3)](https://man7.org/linux/man-pages/man3/catopen.3.html), [gettext(3)](https://man7.org/linux/man-pages/man3/gettext.3.html), [locale(7)](https://man7.org/linux/man-pages/man7/locale.7.html)을 참고하세요.

-   `TMPDIR`은 [tempnam(3)](https://man7.org/linux/man-pages/man3/tempnam.3.html)과 다른 루틴이 만드는 이름의 경로 접두사와, [sort(1)](https://man7.org/linux/man-pages/man1/sort.1.html)와 다른 프로그램이 사용하는 임시 디렉터리에 영향을 줍니다.

-   `LD_LIBRARY_PATH`, `LD_PRELOAD`와 다른 `LD_*` 변수는 동적 로더/링커의 동작에 영향을 줍니다. [ld.so(8)](https://man7.org/linux/man-pages/man8/ld.so.8.html)도 참고하세요.

-   `POSIXLY_CORRECT`는 특정 프로그램과 라이브러리 루틴이 POSIX의 규정을 따르게 합니다.

-   [malloc(3)](https://man7.org/linux/man-pages/man3/malloc.3.html)의 동작은 `MALLOC_*` 변수의 영향을 받습니다.

-   `HOSTALIASES` 변수는 [gethostbyname(3)](https://man7.org/linux/man-pages/man3/gethostbyname.3.html)에 사용할 별칭이 들어 있는 파일의 이름을 지정합니다.

-   `TZ`와 `TZDIR`은 [tzset(3)](https://man7.org/linux/man-pages/man3/tzset.3.html)이 사용하는 시간대 정보를 제공하며, 이를 통해 [ctime(3)](https://man7.org/linux/man-pages/man3/ctime.3.html), [localtime(3)](https://man7.org/linux/man-pages/man3/localtime.3.html), [mktime(3)](https://man7.org/linux/man-pages/man3/mktime.3.html), [strftime(3)](https://man7.org/linux/man-pages/man3/strftime.3.html) 같은 함수에서도 사용됩니다. [tzselect(8)](https://man7.org/linux/man-pages/man8/tzselect.8.html)도 참고하세요.

-   `TERMCAP`은 주어진 터미널을 다루는 방법에 대한 정보를 제공합니다(또는 그런 정보가 들어 있는 파일의 이름을 지정합니다).

-   `COLUMNS`와 `LINES`는 애플리케이션에 창 크기를 알려 주며, 실제 크기를 재정의할 수 있습니다.

-   `PRINTER`나 `LPDEST`는 사용할 프린터를 지정할 수 있습니다. [lpr(1)](https://man7.org/linux/man-pages/man1/lpr.1.html)을 참고하세요.

## 참고 사항

역사적으로, 그리고 표준에 따라 `environ`은 사용자 프로그램에서 선언해야 합니다. 하지만 (비표준) 프로그래머 편의 기능으로, `_GNU_SOURCE` 기능 테스트 매크로가 정의되어 있으면([feature_test_macros(7)](https://man7.org/linux/man-pages/man7/feature_test_macros.7.html) 참고) `environ`이 헤더 파일 `<unistd.h>`에 선언됩니다.

[prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) `PR_SET_MM_ENV_START`와 `PR_SET_MM_ENV_END` 작업을 사용하면 프로세스 환경의 위치를 제어할 수 있습니다.

`HOME`, `LOGNAME`, `SHELL`, `USER` 변수는 세션 관리 인터페이스를 통해 사용자가 바뀔 때 설정되며, 일반적으로 [login(1)](https://man7.org/linux/man-pages/man1/login.1.html) 같은 프로그램이 사용자 데이터베이스(예: [passwd(5)](https://man7.org/linux/man-pages/man5/passwd.5.html))를 바탕으로 설정합니다. ([su(1)](https://man7.org/linux/man-pages/man1/su.1.html)를 사용해 root 사용자로 전환하면 `LOGNAME`과 `USER`가 이전 사용자의 값으로 유지되는 혼합된 환경이 될 수 있습니다. [su(1)](https://man7.org/linux/man-pages/man1/su.1.html) 매뉴얼 페이지를 참고하세요.)

## 버그

여기에는 분명히 보안 위험이 있습니다. `IFS`나 `LD_LIBRARY_PATH`에 특이한 값을 지정한 사용자에게 속아 해로운 일을 한 시스템 명령이 많았습니다.

이름 공간 오염의 위험도 있습니다. *make*나 *autoconf* 같은 프로그램에서는 환경에 있는, 모두 대문자로 된 비슷한 이름의 변수로 기본 유틸리티 이름을 재정의할 수 있습니다. 따라서 원하는 C 컴파일러를 선택하는 데 `CC`를 사용합니다(마찬가지로 `MAKE`, `AR`, `AS`, `FC`, `LD`, `LEX`, `RM`, `YACC` 등이 있음). 하지만 일부 전통적인 용법에서는 이런 환경 변수가 경로 이름 대신 프로그램의 옵션을 지정합니다. 그래서 `MORE`와 `LESS`가 있습니다. 이러한 용법은 잘못된 것으로 간주되며 새 프로그램에서는 피해야 합니다.

## 함께 보기

[bash(1)](https://man7.org/linux/man-pages/man1/bash.1.html), [csh(1)](https://man7.org/linux/man-pages/man1/csh.1.html), [env(1)](https://man7.org/linux/man-pages/man1/env.1.html), [login(1)](https://man7.org/linux/man-pages/man1/login.1.html), [printenv(1)](https://man7.org/linux/man-pages/man1/printenv.1.html), [sh(1)](https://man7.org/linux/man-pages/man1/sh.1.html), [su(1)](https://man7.org/linux/man-pages/man1/su.1.html), [tcsh(1)](https://man7.org/linux/man-pages/man1/tcsh.1.html), [execve(2)](execve.2.md), [clearenv(3)](https://man7.org/linux/man-pages/man3/clearenv.3.html), [exec(3)](https://man7.org/linux/man-pages/man3/exec.3.html), [getenv(3)](https://man7.org/linux/man-pages/man3/getenv.3.html), [putenv(3)](https://man7.org/linux/man-pages/man3/putenv.3.html), [setenv(3)](https://man7.org/linux/man-pages/man3/setenv.3.html), [unsetenv(3)](https://man7.org/linux/man-pages/man3/unsetenv.3.html), [locale(7)](https://man7.org/linux/man-pages/man7/locale.7.html), [ld.so(8)](https://man7.org/linux/man-pages/man8/ld.so.8.html), [pam_env(8)](https://man7.org/linux/man-pages/man8/pam_env.8.html)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
environ(7) 2021-03-22
https://man7.org/linux/man-pages/man7/environ.7.html

Copyright (c) 1993 Michael Haardt (michael@moria.de),
  Fri Apr  2 11:32:09 MET DST 1993
and Andries Brouwer (aeb@cwi.nl), Fri Feb 14 21:47:50 1997.

%%%LICENSE_START(GPLv2+_DOC_FULL)
This is free documentation; you can redistribute it and/or
modify it under the terms of the GNU General Public License as
published by the Free Software Foundation; either version 2 of
the License, or (at your option) any later version.

The GNU General Public License's references to "object code"
and "executables" are to be interpreted as the output of any
document formatting or typesetting system, including
intermediate and printed output.

This manual is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public
License along with this manual; if not, see
<http://www.gnu.org/licenses/>.
%%%LICENSE_END

Modified Sun Jul 25 10:45:30 1993 by Rik Faith (faith@cs.unc.edu)
Modified Sun Jul 21 21:25:26 1996 by Andries Brouwer (aeb@cwi.nl)
Modified Mon Oct 21 17:47:19 1996 by Eric S. Raymond (esr@thyrsus.com)
Modified Wed Aug 27 20:28:58 1997 by Nicolás Lichtmaier (nick@debian.org)
Modified Mon Sep 21 00:00:26 1998 by Andries Brouwer (aeb@cwi.nl)
Modified Wed Jan 24 06:37:24 2001 by Eric S. Raymond (esr@thyrsus.com)
Modified Thu Dec 13 23:53:27 2001 by Martin Schulze <joey@infodrom.org>
```

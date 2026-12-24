<!-- 원문: https://man7.org/linux/man-pages/man7/glob.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# glob(7)

## 이름

glob - 경로 이름 글롭

## 설명

오래전 UNIX V6에는 와일드카드 패턴을 확장하는 `/etc/glob`이라는 프로그램이 있었습니다. 그 뒤 곧 이것은 셸 내장 기능이 되었습니다.

요즘은 사용자 프로그램을 위해 이 기능을 수행하는 라이브러리 루틴 [glob(3)](https://man7.org/linux/man-pages/man3/glob.3.html)도 있습니다.

규칙은 다음과 같습니다(POSIX.2, 3.13).

### 와일드카드 일치

문자열에 '?', '\*', '\[' 문자 중 하나가 들어 있으면 와일드카드 패턴입니다. 글롭은 와일드카드 패턴을 그 패턴과 일치하는 경로 이름의 목록으로 확장하는 작업입니다. 일치는 다음과 같이 정의됩니다.

'?'(대괄호 사이에 있지 않은 것)는 임의의 단일 문자와 일치합니다.

'\*'(대괄호 사이에 있지 않은 것)는 빈 문자열을 포함한 임의의 문자열과 일치합니다.

**문자 클래스**

맨 앞의 '\[' 뒤에 오는 첫 문자가 '!'가 아닌 표현식 "`[...]`"는 단일 문자, 즉 대괄호로 묶인 문자 중 하나와 일치합니다. 대괄호로 묶인 문자열은 비어 있을 수 없습니다. 따라서 '\]'가 첫 문자라면 대괄호 사이에 올 수 있습니다. (따라서 "`[][!]`"는 세 문자 '\[', '\]', '!'와 일치합니다.)

**범위**

특별한 규약이 하나 있습니다. '-'로 구분된 두 문자는 범위를 나타냅니다. (따라서 "`[A-Fa-f0-9]`"는 "`[ABCDEFabcdef0123456789]`"와 같습니다.) '-'를 대괄호 사이의 첫 문자나 마지막 문자로 두면 문자 그대로의 의미로 포함할 수 있습니다. (따라서 "`[]-]`"는 두 문자 '\]'와 '-'에만 일치하고, "`[--0]`"는 세 문자 '-', '.', '0'과 일치합니다. '/'는 일치시킬 수 없기 때문입니다.)

**여집합**

표현식 "`[!...]`"는 단일 문자, 즉 첫 번째 '!'를 제거해서 얻은 표현식과 일치하지 않는 임의의 문자와 일치합니다. (따라서 "`[!]a-]`"는 '\]', 'a', '-'를 제외한 임의의 단일 문자와 일치합니다.)

'?', '\*', '\['의 특별한 의미는 앞에 백슬래시를 붙이거나, 셸 명령줄의 일부라면 따옴표로 묶어서 제거할 수 있습니다. 대괄호 사이에서 이 문자들은 문자 자체를 나타냅니다. 따라서 "`[[?*\]`"는 네 문자 '\[', '?', '\*', '\\'와 일치합니다.

### 경로 이름

글롭은 경로 이름의 각 구성 요소에 따로 적용됩니다. 경로 이름의 '/'는 '?'나 '\*' 와일드카드, 또는 "`[.-0]`" 같은 범위와 일치시킬 수 없습니다. 명시적인 '/' 문자가 들어 있는 범위는 구문상 올바르지 않습니다. (POSIX는 구문상 올바르지 않은 패턴을 변경하지 않고 그대로 둘 것을 요구합니다.)

파일 이름이 '.'으로 시작하면 이 문자는 명시적으로 일치시켜야 합니다. (따라서 `rm *`는 .profile을 제거하지 않으며, `tar c *`는 모든 파일을 아카이브하지 않습니다. `tar c .`가 더 낫습니다.)

### 빈 목록

위에서 설명한 "와일드카드 패턴을 일치하는 경로 이름의 목록으로 확장한다"라는 멋지고 단순한 규칙이 원래 UNIX의 정의였습니다. 이 정의에서는 빈 목록으로 확장되는 패턴을 사용할 수 있었습니다. 예를 들면 다음과 같습니다.

```text
xv -wait 0 *.gif *.jpg
```

여기서 \*.gif 파일이 하나도 없을 수 있으며, 이는 오류가 아닙니다. 하지만 POSIX는 와일드카드 패턴이 구문상 올바르지 않거나 일치하는 경로 이름의 목록이 비어 있으면 패턴을 변경하지 않고 그대로 둘 것을 요구합니다. `bash`에서는 다음 명령을 사용해 고전적인 동작을 강제할 수 있습니다.

```text
shopt -s nullglob
```

(비슷한 문제가 다른 곳에서도 발생합니다. 예를 들어 오래된 스크립트에 다음과 같은 내용이 있는 곳에서

```text
rm `find . -name "*~"`
```

새 스크립트에는 다음이 필요합니다.

```text
rm -f nosuchfile `find . -name "*~"`
```

이는 빈 인수 목록으로 호출된 `rm`의 오류 메시지를 피하기 위한 것입니다.)

## 참고 사항

### 정규 표현식

와일드카드 패턴은 정규 표현식과 조금 비슷하지만 정규 표현식이 아니라는 점에 유의하세요. 우선 와일드카드 패턴은 텍스트가 아니라 파일 이름과 일치시키며, 다음으로 규약이 같지 않습니다. 예를 들어 정규 표현식에서 '\*'는 앞에 있는 것이 0번 이상 반복됨을 의미합니다.

정규 표현식에는 부정을 '^'로 나타내는 대괄호 표현식이 있으므로, POSIX는 와일드카드 패턴 "`[^...]`"의 효과를 정의되지 않은 것으로 선언했습니다.

### 문자 클래스와 국제화

물론 범위는 원래 ASCII 범위를 의미하도록 만들어졌으므로, "`[ -%]`"는 "`[ !"#$%]`"를 나타내고 "`[a-z]`"는 "임의의 소문자"를 나타냅니다. 일부 UNIX 구현은 이를 일반화해 범위 X-Y가 X의 코드와 Y의 코드 사이에 있는 코드를 가진 문자 집합을 나타내게 했습니다. 하지만 이 경우 사용자가 로컬 시스템에서 사용 중인 문자 코딩을 알아야 하며, 로컬 알파벳의 정렬 순서가 문자 코드의 순서와 다르면 편리하지도 않습니다. 따라서 POSIX는 와일드카드 패턴과 정규 표현식 모두에서 대괄호 표기법을 크게 확장했습니다. 위에서 대괄호 표현식에 나올 수 있는 세 가지 유형의 항목, 즉 (i) 부정, (ii) 명시적인 단일 문자, (iii) 범위를 살펴보았습니다. POSIX는 범위를 국제적으로 더 유용한 방식으로 명시하고 세 가지 유형을 더 추가합니다.

(iii) 범위 X-Y는 현재 로캘의 `LC_COLLATE` 카테고리로 정의된 현재 정렬 순서에서 X와 Y 사이(양 끝 포함)에 있는 모든 문자로 이루어집니다.

(iv) 다음과 같은 이름 있는 문자 클래스가 있습니다.

```text
[:alnum:]  [:alpha:]  [:blank:]  [:cntrl:]
[:digit:]  [:graph:]  [:lower:]  [:print:]
[:punct:]  [:space:]  [:upper:]  [:xdigit:]
```

이를 사용하면 "`[a-z]`" 대신 "`[[:lower:]]`"라고 쓸 수 있으며, 알파벳에서 'z' 뒤에 글자가 세 개 더 있는 덴마크에서도 제대로 작동합니다. 이 문자 클래스들은 현재 로캘의 `LC_CTYPE` 카테고리로 정의됩니다.

(v) "`[.ch.]`"나 "`[.a-acute.]`" 같은 정렬 기호가 있습니다. "`[.`"와 "`.]`" 사이의 문자열은 현재 로캘에 정의된 정렬 요소입니다. 이는 여러 문자로 된 요소일 수도 있습니다.

(vi) "`[=a=]`" 같은 동치 클래스 표현식이 있습니다. "`[=`"와 "`=]`" 사이의 문자열은 현재 로캘에 정의된 동치 클래스에 속하는 임의의 정렬 요소입니다. 예를 들어 "`[[=a=]]`"는 "`[aáàäâ]`", 즉 "`[a[.a-acute.][.a-grave.][.a-umlaut.][.a-circumflex.]]`"와 같을 수 있습니다.

## 함께 보기

[sh(1)](https://man7.org/linux/man-pages/man1/sh.1.html), [fnmatch(3)](https://man7.org/linux/man-pages/man3/fnmatch.3.html), [glob(3)](https://man7.org/linux/man-pages/man3/glob.3.html), [locale(7)](https://man7.org/linux/man-pages/man7/locale.7.html), [regex(7)](regex.7.md)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
glob(7) 2020-08-13
https://man7.org/linux/man-pages/man7/glob.7.html

Copyright (c) 1998 Andries Brouwer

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

2003-08-24 fix for / by John Kristoff + joey
```

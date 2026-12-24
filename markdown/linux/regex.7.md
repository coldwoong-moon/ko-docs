<!-- 원문: https://man7.org/linux/man-pages/man7/regex.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# regex(7)

## 이름

regex - POSIX.2 정규 표현식

## 설명

POSIX.2에 정의된 정규 표현식("RE")에는 두 가지 형식이 있습니다. 현대적 RE(대략 *egrep*의 정규 표현식. POSIX.2에서는 "확장" RE라고 함)와 구식 RE(대략 [ed(1)](https://man7.org/linux/man-pages/man1/ed.1.html)의 정규 표현식. POSIX.2 "기본" RE)입니다. 구식 RE는 대부분 일부 오래된 프로그램의 하위 호환성을 위해 존재하며, 마지막에 설명합니다. POSIX.2는 RE 구문과 의미의 일부 측면을 정해 두지 않습니다. "†"는 이러한 측면에 대한 결정 중 다른 POSIX.2 구현으로 완전히 이식되지 않을 수 있는 것을 표시합니다.

(현대적) RE는 '\|'로 구분된, 하나† 이상의 비어 있지 않은† *가지*(branch)입니다. 가지 중 하나와 일치하는 모든 것과 일치합니다.

가지는 하나† 이상의 *조각*(piece)을 이어 붙인 것입니다. 첫 번째 조각에 대한 일치 뒤에 두 번째 조각에 대한 일치가 오는 식으로 일치합니다.

조각은 *원자*(atom)이며, 그 뒤에 하나의† '\*', '+', '?', 또는 *한계*(bound)가 올 수 있습니다. '\*'가 뒤에 오는 원자는 그 원자와의 일치가 0번 이상 이어지는 시퀀스와 일치합니다. '+'가 뒤에 오는 원자는 그 원자와의 일치가 1번 이상 이어지는 시퀀스와 일치합니다. '?'가 뒤에 오는 원자는 그 원자와의 일치가 0번 또는 1번 있는 시퀀스와 일치합니다.

*한계*는 '{' 뒤에 부호 없는 십진 정수가 오고, 그 뒤에 ','가 올 수 있으며, 그 뒤에 부호 없는 십진 정수가 하나 더 올 수 있고, 마지막에 항상 '}'가 오는 것입니다. 정수는 0과 `RE_DUP_MAX`(255†) 사이(양 끝 포함)여야 하며, 정수가 두 개이면 첫 번째가 두 번째를 초과할 수 없습니다. 정수 *i* 하나가 들어 있고 쉼표가 없는 한계가 뒤에 오는 원자는 그 원자와의 일치가 정확히 *i*번 이어지는 시퀀스와 일치합니다. 정수 *i* 하나와 쉼표가 들어 있는 한계가 뒤에 오는 원자는 그 원자와의 일치가 *i*번 이상 이어지는 시퀀스와 일치합니다. 두 정수 *i*와 *j*가 들어 있는 한계가 뒤에 오는 원자는 그 원자와의 일치가 *i*번부터 *j*번까지(양 끝 포함) 이어지는 시퀀스와 일치합니다.

원자는 다음 중 하나입니다. "`()`"로 묶인 정규 표현식(그 정규 표현식에 대한 일치와 일치), 비어 있는 "`()`"(널 문자열과 일치)†, *대괄호 표현식*(아래 참고), '.'(임의의 단일 문자와 일치), '^'(줄의 시작 부분에 있는 널 문자열과 일치), '$'(줄의 끝 부분에 있는 널 문자열과 일치), '\\' 뒤에 "`^.[$()|*+?{\`" 문자 중 하나가 오는 것(일반 문자로 취급한 그 문자와 일치), '\\' 뒤에 다른 임의의 문자가 오는 것†('\\'가 없는 것처럼† 일반 문자로 취급한 그 문자와 일치), 또는 다른 의미가 없는 단일 문자(그 문자와 일치). 뒤에 숫자가 아닌 문자가 오는 '{'는 일반 문자이며 한계의 시작이 아닙니다†. RE를 '\\'로 끝내는 것은 허용되지 않습니다.

*대괄호 표현식*은 "`[]`"로 묶인 문자의 목록입니다. 보통 목록에 있는 임의의 단일 문자와 일치합니다(단, 아래 참고). 목록이 '^'로 시작하면 목록의 나머지에 있지 *않은* 임의의 단일 문자와 일치합니다(단, 아래 참고). 목록에 있는 두 문자가 '-'로 구분되어 있으면, 이는 정렬 순서에서 그 두 문자 사이(양 끝 포함)에 있는 문자 전체 *범위*의 줄임 표현입니다. 예를 들어 ASCII에서 "`[0-9]`"는 임의의 십진 숫자와 일치합니다. "`a-c-e`"처럼 두 범위가 끝점을 공유하는 것은 허용되지 않습니다†. 범위는 정렬 순서에 크게 의존하므로, 이식 가능한 프로그램은 범위에 의존하지 않아야 합니다.

목록에 리터럴 '\]'를 포함하려면 (있을 수 있는 '^' 다음의) 첫 번째 문자로 두세요. 리터럴 '-'를 포함하려면 첫 번째나 마지막 문자, 또는 범위의 두 번째 끝점으로 두세요. 리터럴 '-'를 범위의 첫 번째 끝점으로 사용하려면 "`[.`"와 "`.]`"로 묶어 정렬 요소(아래 참고)로 만드세요. 이것들과 '\['를 사용하는 일부 조합(다음 단락 참고)을 제외하고, '\\'를 포함한 다른 모든 특수 문자는 대괄호 표현식 안에서 특별한 의미를 잃습니다.

대괄호 표현식 안에서 "`[.`"와 "`.]`"로 묶인 정렬 요소(문자, 단일 문자인 것처럼 정렬되는 여러 문자 시퀀스, 또는 둘 중 하나에 대한 정렬 순서 이름)는 그 정렬 요소의 문자 시퀀스를 나타냅니다. 이 시퀀스는 대괄호 표현식 목록의 단일 요소입니다. 따라서 여러 문자로 된 정렬 요소가 들어 있는 대괄호 표현식은 둘 이상의 문자와 일치할 수 있습니다. 예를 들어 정렬 순서에 "ch" 정렬 요소가 포함되어 있으면, RE "`[[.ch.]]*c`"는 "chchcc"의 처음 다섯 문자와 일치합니다.

대괄호 표현식 안에서 "`[=`"와 "`=]`"로 묶인 정렬 요소는 동치 클래스이며, 그 요소 자신을 포함해 그 요소와 동치인 모든 정렬 요소의 문자 시퀀스를 나타냅니다. (다른 동치 정렬 요소가 없으면, 묶는 구분자가 "`[.`"와 "`.]`"인 것처럼 처리됩니다.) 예를 들어 o와 ô가 한 동치 클래스의 구성원이면 "`[[=o=]]`", "`[[=ô=]]`", "`[oô]`"는 모두 같은 의미입니다. 동치 클래스는 범위의 끝점이 될 수 없습니다†.

대괄호 표현식 안에서 "`[:`"와 "`:]`"로 묶인 *문자 클래스*의 이름은 그 클래스에 속하는 모든 문자의 목록을 나타냅니다. 표준 문자 클래스 이름은 다음과 같습니다.

| alnum | digit | punct |
| --- | --- | --- |
| alpha | graph | space |
| blank | lower | upper |
| cntrl | print | xdigit |

이들은 [wctype(3)](https://man7.org/linux/man-pages/man3/wctype.3.html)에 정의된 문자 클래스를 나타냅니다. 로캘이 다른 문자 클래스를 제공할 수도 있습니다. 문자 클래스는 범위의 끝점으로 사용할 수 없습니다.

RE가 주어진 문자열의 둘 이상의 부분 문자열과 일치할 수 있으면, RE는 문자열에서 가장 먼저 시작하는 것과 일치합니다. RE가 그 지점에서 시작하는 둘 이상의 부분 문자열과 일치할 수 있으면, 가장 긴 것과 일치합니다. 부분 표현식도 전체 일치가 가능한 한 길어야 한다는 제약 아래에서 가능한 가장 긴 부분 문자열과 일치하며, RE에서 먼저 시작하는 부분 표현식이 나중에 시작하는 것보다 우선합니다. 따라서 상위 수준의 부분 표현식이 그것을 구성하는 하위 수준의 부분 표현식보다 우선한다는 점에 유의하세요.

일치 길이는 정렬 요소가 아니라 문자 단위로 측정합니다. 널 문자열은 일치가 전혀 없는 것보다 긴 것으로 간주합니다. 예를 들어 "`bb*`"는 "abbbc"의 가운데 세 문자와 일치하고, "`(wee|week)(knights|nights)`"는 "weeknights"의 열 문자 모두와 일치합니다. "`(.*).*`"를 "abc"와 대조하면 괄호로 묶인 부분 표현식이 세 문자 모두와 일치하고, "`(a*)*`"를 "bc"와 대조하면 전체 RE와 괄호로 묶인 부분 표현식이 모두 널 문자열과 일치합니다.

대소문자를 구분하지 않는 일치를 지정하면, 효과는 알파벳에서 모든 대소문자 구분이 사라진 것과 비슷합니다. 여러 대소문자 형태로 존재하는 알파벳 문자가 대괄호 표현식 밖에서 일반 문자로 나타나면, 두 형태를 모두 포함하는 대괄호 표현식으로 사실상 변환됩니다. 예를 들어 'x'는 "`[xX]`"가 됩니다. 대괄호 표현식 안에 나타나면 그 문자의 모든 대소문자 대응 문자가 대괄호 표현식에 추가되므로, 예를 들어 "`[x]`"는 "`[xX]`"가 되고 "`[^x]`"는 "`[^xX]`"가 됩니다.

RE의 길이에는 특별한 제한이 없습니다†. 구현이 256바이트보다 긴 RE를 받아들이지 않더라도 여전히 POSIX를 준수할 수 있으므로, 이식을 목적으로 하는 프로그램은 256바이트보다 긴 RE를 사용하지 않아야 합니다.

구식("기본") 정규 표현식은 여러 면에서 다릅니다. '\|', '+', '?'는 일반 문자이며 이들의 기능에 해당하는 것이 없습니다. 한계의 구분자는 "`\{`"와 "`\}`"이고, '{'와 '}' 자체는 일반 문자입니다. 중첩된 부분 표현식의 괄호는 "`\(`"와 "`\)`"이고, '('와 ')' 자체는 일반 문자입니다. '^'는 RE의 시작이나† 괄호로 묶인 부분 표현식의 시작을 제외하면 일반 문자이고, '$'는 RE의 끝이나† 괄호로 묶인 부분 표현식의 끝을 제외하면 일반 문자이며, '\*'는 RE의 시작이나 괄호로 묶인 부분 표현식의 시작(앞에 있을 수 있는 '^' 다음)에 나타나면 일반 문자입니다.

마지막으로 새로운 유형의 원자인 *역참조*(back reference)가 하나 있습니다. '\\' 뒤에 0이 아닌 십진 숫자 *d*가 오면 *d*번째 괄호로 묶인 부분 표현식(여는 괄호의 위치를 기준으로 왼쪽에서 오른쪽으로 부분 표현식에 번호를 매김)과 일치한 것과 같은 문자 시퀀스와 일치합니다. 따라서 예를 들어 "`\([bc]\)\1`"은 "bb"나 "cc"와 일치하지만 "bc"와는 일치하지 않습니다.

## 버그

두 종류의 RE가 있는 것은 엉성한 일입니다.

현재 POSIX.2 명세에 따르면, 짝이 맞지 않는 '('가 없을 때 ')'는 일반 문자입니다. 이는 문구 오류로 인한 의도하지 않은 결과이며 변경될 가능성이 큽니다. 이에 의존하지 마세요.

역참조는 끔찍하게 엉성하며, 효율적인 구현에 큰 문제를 일으킵니다. 또한 다소 모호하게 정의되어 있습니다("`a\(\(b\)*\2\)*d`"는 "abbbd"와 일치할까요?). 사용하지 마세요.

대소문자를 구분하지 않는 일치에 대한 POSIX.2의 명세는 모호합니다. 위에서 제시한 "한 형태는 모든 형태를 의미한다"라는 정의는 올바른 해석에 대한 구현자들 사이의 현재 합의입니다.

## 저자

이 페이지는 Henry Spencer의 regex 패키지에서 가져왔습니다.

## 함께 보기

[grep(1)](https://man7.org/linux/man-pages/man1/grep.1.html), [regex(3)](https://man7.org/linux/man-pages/man3/regex.3.html)

POSIX.2, 2.8절(Regular Expression Notation).

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
regex(7) 2020-08-13
https://man7.org/linux/man-pages/man7/regex.7.html

From Henry Spencer's regex package (as found in the apache
distribution). The package carries the following copyright:

 Copyright 1992, 1993, 1994 Henry Spencer.  All rights reserved.
%%%LICENSE_START(MISC)
 This software is not subject to any license of the American Telephone
 and Telegraph Company or of the Regents of the University of California.

 Permission is granted to anyone to use this software for any purpose
 on any computer system, and to alter it and redistribute it, subject
 to the following restrictions:

 1. The author is not responsible for the consequences of use of this
    software, no matter how awful, even if they arise from flaws in it.

 2. The origin of this software must not be misrepresented, either by
    explicit claim or by omission.  Since few users ever read sources,
    credits must appear in the documentation.

 3. Altered versions must be plainly marked as such, and must not be
    misrepresented as being the original software.  Since few users
    ever read sources, credits must appear in the documentation.

 4. This notice may not be removed or altered.
%%%LICENSE_END

In order to comply with `credits must appear in the documentation'
I added an AUTHOR paragraph below - aeb.

In the default nroff environment there is no dagger \(dg.

2005-05-11 Removed discussion of `[[:<:]]' and `[[:>:]]', which
        appear not to be in the glibc implementation of regcomp
```

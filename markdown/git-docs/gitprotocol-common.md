<!-- 원문: https://git-scm.com/docs/gitprotocol-common | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitprotocol-common(5)

## 이름

gitprotocol-common - 여러 프로토콜에 공통된 사항

## 개요

```text
<over-the-wire-protocol>
```

## 설명

이 문서는 Git에서 사용하는 여러 통신 프로토콜과 파일 형식에 공통된 사항을 정의합니다.

## ABNF 표기법

프로토콜 문서에서는 RFC 5234에 설명된 ABNF 표기법을 사용하며, 다음 핵심 규칙만 대체하여 사용합니다.

```text
  HEXDIG    =  DIGIT / "a" / "b" / "c" / "d" / "e" / "f"
```

다음 공통 규칙도 정의합니다.

```text
  NUL       =  %x00
  zero-id   =  40*"0"
  obj-id    =  40*(HEXDIGIT)

  refname  =  "HEAD"
  refname /=  "refs/" <see discussion below>
```

참조 이름(refname)은 "refs/"로 시작하고 *git-check-ref-format* 명령의 유효성 검사 규칙을 위반하지 않는 계층적 옥텟 문자열입니다. 더 구체적으로는 다음과 같습니다.

1. 계층적(디렉터리) 묶음을 위해 슬래시 `/`를 포함할 수 있지만, 슬래시로 구분된 구성 요소는 점 .으로 시작할 수 없습니다.
2. `/`를 하나 이상 포함해야 합니다. 이는 `heads/`, `tags/` 같은 범주가 있도록 강제하지만, 실제 이름은 제한되지 않습니다.
3. 어디에도 연속된 두 점 `..`이 있을 수 없습니다.
4. 어디에도 ASCII 제어 문자(즉, 값이 \\040보다 작은 바이트 또는 \\177 `DEL`), 공백, 물결표 `~`, 캐럿 `^`, 콜론 `:`, 물음표 ?, 별표 `*`, 여는 대괄호 [가 있을 수 없습니다.
5. 슬래시 `/`나 점 .으로 끝날 수 없습니다.
6. 시퀀스 `.lock`으로 끝날 수 없습니다.
7. 시퀀스 `@`{를 포함할 수 없습니다.
8. `\\`를 포함할 수 없습니다.

## pkt-line 형식

페이로드의 상당 부분은(전부는 아님) pkt-line을 중심으로 설명됩니다.

pkt-line은 가변 길이 바이너리 문자열입니다. 줄의 처음 4바이트인 pkt-len은 줄의 전체 길이를 16진수로 나타냅니다. pkt-len에는 길이의 16진수 표현을 담는 데 사용하는 4바이트도 포함됩니다.

pkt-line에는 바이너리 데이터가 포함될 수 있으므로(MAY), 구현자는 pkt-line 파싱/형식 지정 루틴이 8비트 클린이 되도록 해야 합니다(MUST).

바이너리가 아닌 줄은 LF로 끝나는 것이 좋으며(SHOULD BE), LF가 있으면 전체 길이에 포함해야 합니다(MUST). 받는 쪽은 끝의 LF 유무와 관계없이 바이너리가 아닌 데이터가 있는 pkt-line을 똑같이 취급해야 합니다(MUST)(LF가 있으면 제거하고, 없어도 문제 삼지 않음).

pkt-line의 데이터 구성 요소의 최대 길이는 65516바이트입니다. 구현은 길이가 65520(페이로드 65516바이트 + 길이 데이터 4바이트)을 초과하는 pkt-line을 보내서는 안 됩니다(MUST NOT).

구현은 빈 pkt-line("0004")을 보내지 않는 것이 좋습니다(SHOULD NOT).

길이 필드가 0("0000")인 pkt-line은 flush-pkt이라고 하는 특수한 경우이며, 빈 pkt-line("0004")과 다르게 처리해야 합니다(MUST).

```text
  pkt-line     =  data-pkt / flush-pkt

  data-pkt     =  pkt-len pkt-payload
  pkt-len      =  4*(HEXDIG)
  pkt-payload  =  (pkt-len - 4)*(OCTET)

  flush-pkt    = "0000"
```

예(C 스타일 문자열)는 다음과 같습니다.

```text
  pkt-line          actual value
  ---------------------------------
  "0006a\n"         "a\n"
  "0005a"           "a"
  "000bfoobar\n"    "foobar\n"
  "0004"            ""
```

## GIT

[git(1)](git.md) 모음의 일부입니다.

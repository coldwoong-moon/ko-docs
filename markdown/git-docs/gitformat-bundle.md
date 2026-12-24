<!-- 원문: https://git-scm.com/docs/gitformat-bundle | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitformat-bundle(5)

## 이름

gitformat-bundle - 번들 파일 형식

## 개요

```text
*.bundle
*.bdl
```

## 설명

Git 번들 형식은 참조와 Git 객체를 모두 나타내는 형식입니다. 번들은 [git-show-ref(1)](git-show-ref.md)와 비슷한 형식의 헤더와 그 뒤에 오는 \*.pack 형식의 팩으로 이루어집니다.

이 형식은 [git-bundle(1)](git-bundle.md) 명령이 만들고 읽으며, [git-fetch(1)](git-fetch.md)와 [git-clone(1)](git-clone.md) 등에서 지원합니다.

## 형식

ABNF 표기법을 사용하여 Git 번들 형식을 정의합니다. 자세한 내용은 [gitprotocol-common(5)](gitprotocol-common.md)을 참고하세요.

v2 번들은 다음과 같습니다.

```text
bundle    = signature *prerequisite *reference LF pack
signature = "# v2 git bundle" LF

prerequisite = "-" obj-id SP comment LF
comment      = *CHAR
reference    = obj-id SP refname LF

pack         = ... ; packfile
```

v3 번들은 다음과 같습니다.

```text
bundle    = signature *capability *prerequisite *reference LF pack
signature = "# v3 git bundle" LF

capability   = "@" key ["=" value] LF
prerequisite = "-" obj-id SP comment LF
comment      = *CHAR
reference    = obj-id SP refname LF
key          = 1*(ALPHA / DIGIT / "-")
value        = *(%01-09 / %0b-FF)

pack         = ... ; packfile
```

## 의미 체계

Git 번들은 여러 부분으로 구성됩니다.

- "기능(Capabilities)"은 v3 형식에만 있으며, 번들을 제대로 읽는 데 필요한 기능을 나타냅니다.
- "선행 조건(Prerequisites)"은 번들에 포함되어 있지 않은(NOT) 객체로서, 번들의 데이터를 사용하기 위해 번들을 읽는 쪽이 반드시 이미 가지고 있어야 하는(MUST) 객체를 나열합니다. 번들에 저장된 객체는 선행 조건 객체와 거기서 도달 가능한 모든 것을 가리킬 수 있고(예: 번들의 트리 객체가 선행 조건에서 도달 가능한 블롭을 참조할 수 있음), 그리고/또는 선행 조건 객체에 대한 델타로 표현될 수 있습니다.
- "참조(References)"는 이력 그래프의 끝, 즉 번들을 읽는 쪽이 번들에서 "git fetch"할 수 있는(CAN) 것을 기록합니다.
- "팩(Pack)"은 위의 "참조"에 기록된 참조가 있는 저장소에서, 위의 "선행 조건"에 나열된 객체를 가리키는 참조가 있는 저장소로 페치할 때 "git fetch"가 보낼 팩 데이터 스트림입니다.

번들 형식에서는 선행 조건 obj-id 다음에 주석이 올 수 있습니다. 이는 주석이며 특별한 의미가 없습니다. 번들을 쓰는 쪽은 여기에 어떤 문자열이든 넣을 수 있습니다(MAY). 번들을 읽는 쪽은 주석을 무시해야 합니다(MUST).

### 얕은 클론과 Git 번들에 대한 참고 사항

선행 조건은 얕은 클론의 경계를 나타내지 않는다는 점에 유의하세요. 선행 조건과 얕은 클론 경계의 의미 체계는 서로 다르며, Git 번들 v2 형식은 얕은 클론 저장소를 나타낼 수 없습니다.

## 기능

협상할 기회가 없으므로, 알 수 없는 기능이 있으면 *git bundle*은 중단됩니다.

- `object-format`은 사용 중인 해시 알고리즘을 지정하며, `extensions.objectFormat` 구성 값과 같은 값을 받을 수 있습니다.
- `filter`는 [git-rev-list(1)](git-rev-list.md)의 `--filter` 옵션에서와 같은 객체 필터를 지정합니다. 결과 팩 파일은 번들에서 풀린 후 `.promisor` 팩 파일로 표시되어야 합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.

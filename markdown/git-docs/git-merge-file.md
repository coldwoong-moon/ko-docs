<!-- 원문: https://git-scm.com/docs/git-merge-file | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-merge-file(1)

## 이름

git-merge-file - 3-way 파일 병합 실행

## 개요

```text
git merge-file [-L <current-name> [-L <base-name> [-L <other-name>]]]
        [--ours|--theirs|--union] [-p|--stdout] [-q|--quiet] [--marker-size=<n>]
        [--[no-]diff3] [--object-id] <current> <base> <other>
```

## 설명

세 파일 `<current>`, `<base>`, `<other>`가 주어지면 *git merge-file*은 `<base>`에서 `<other>`로 이어지는 모든 변경 사항을 `<current>`에 통합합니다. 결과는 보통 `<current>`에 기록됩니다. *git merge-file*은 원본에 대한 별개의 변경 사항을 결합할 때 유용합니다. `<base>`가 원본이고 `<current>`와 `<other>`가 모두 `<base>`를 수정한 것이라면, *git merge-file*은 두 변경 사항을 결합합니다.

`<current>`와 `<other>` 모두 공통된 줄 구간에 변경 사항이 있으면 충돌이 발생합니다. 충돌이 발견되면 *git merge-file*은 보통 경고를 출력하고 충돌 부분을 &lt;&lt;&lt;&lt;&lt;&lt;&lt;와 &gt;&gt;&gt;&gt;&gt;&gt;&gt; 표시가 있는 줄로 둘러쌉니다. 일반적인 충돌은 다음과 같습니다.

```text
<<<<<<< A
lines in file A
=======
lines in file B
>>>>>>> B
```

충돌이 있으면 사용자가 결과를 편집하여 둘 중 하나를 삭제해야 합니다. 그러나 `--ours`, `--theirs`, `--union` 옵션이 적용되면 각각 `<current>`의 줄, `<other>`의 줄, 또는 양쪽의 줄을 우선하여 충돌을 해결합니다. 충돌 표시의 길이는 `--marker-size` 옵션으로 지정할 수 있습니다.

`--object-id`를 지정하면 병합할 대상을 파일이 아니라 블롭을 가리키는 객체 ID의 목록으로 지정한다는 점을 제외하고 정확히 똑같이 동작합니다.

이 프로그램의 종료 값은 오류가 발생하면 음수이고, 그렇지 않으면 충돌의 수입니다(충돌이 127개보다 많으면 127로 제한됨). 깔끔하게 병합되면 종료 값은 0입니다.

*git merge-file*은 RCS *merge*의 최소 복제본으로 설계되었습니다. 즉, RCS *merge*의 기능 중 [git(1)](git.md)에 필요한 기능을 모두 구현합니다.

## 옵션

`--object-id`

:   병합할 내용을 파일 대신 현재 저장소의 블롭으로 지정합니다. 이 경우 작업은 유효한 저장소 안에서 수행해야 합니다.

    `-p` 옵션을 지정하면 병합된 파일(충돌이 있으면 충돌 포함)이 평소처럼 표준 출력으로 나갑니다. 그렇지 않으면 병합된 파일을 객체 저장소에 기록하고 그 블롭의 객체 ID를 표준 출력에 씁니다.

-L &lt;label&gt;

:   이 옵션은 최대 세 번 지정할 수 있으며, 충돌 보고에서 해당 파일 이름 대신 사용할 레이블을 지정합니다. 즉, `git merge-file -L x -L y -L z a b c`는 파일 a, b, c가 아니라 파일 x, y, z에서 나온 것처럼 보이는 출력을 생성합니다.

`-p`

:   결과를 `<current>`에 덮어쓰지 않고 표준 출력으로 보냅니다.

`-q`

:   조용히 실행합니다. 충돌에 대해 경고하지 않습니다.

`--diff3`

:   충돌을 "diff3" 스타일로 표시합니다.

`--zdiff3`

:   충돌을 "zdiff3" 스타일로 표시합니다.

    `--diff3`와 `--zdiff3` 옵션의 기본값은 `merge.conflictStyle` 구성 변수의 값입니다([git-config(1)](git-config.md) 참고).

`--ours`
`--theirs`
`--union`

:   충돌을 파일에 남겨 두는 대신 우리 쪽(또는 상대 쪽, 또는 양쪽)의 줄을 우선하여 충돌을 해결합니다.

`--diff-algorithm={patience|minimal|histogram|myers}`

:   병합할 때 다른 diff 알고리즘을 사용합니다. 현재 기본값은 "myers"이지만, "histogram"처럼 더 최근의 알고리즘을 선택하면 중요하지 않은 줄(예: 서로 다른 함수의 중괄호)이 일치하여 발생하는 잘못된 병합을 피하는 데 도움이 될 수 있습니다. [git-diff(1)](git-diff.md)의 `--diff-algorithm`도 참고하세요.

## 예제

`git merge-file README.my README README.upstream`

:   README 이후 README.my와 README.upstream에 이루어진 변경 사항을 결합하여 병합을 시도하고 결과를 README.my에 씁니다.

`git merge-file -L a -L b -L c tmp/a123 tmp/b234 tmp/c345`

:   tmp/a123과 tmp/c345를 기준 tmp/b234로 병합하되, `tmp/a123`과 `tmp/c345` 대신 레이블 `a`와 `c`를 사용합니다.

`git merge-file -p --object-id abc1234 def567 890abcd`

:   def567 이후 블롭 abc1234와 890abcd에 이루어진 변경 사항을 결합하여 병합을 시도하고 결과를 표준 출력에 씁니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.

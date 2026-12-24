<!-- 원문: https://git-scm.com/docs/git-replace | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-replace(1)

## 이름

git-replace - 객체를 대체하는 참조 생성, 나열, 삭제하기

## 개요

```text
git replace [-f] <object> <replacement>
git replace [-f] --edit <object>
git replace [-f] --graft <commit> [<parent>…]
git replace [-f] --convert-graft-file
git replace -d <object>…
git replace [--format=<format>] [-l [<pattern>]]
```

## 설명

`refs/replace/` 네임스페이스에 *대체(replace)* 참조를 추가합니다.

*대체* 참조의 이름은 대체되는 객체의 SHA-1입니다. *대체* 참조의 내용은 대체하는 객체의 SHA-1입니다.

대체되는 객체와 대체하는 객체는 타입이 같아야 합니다. `-f`를 사용하면 이 제한을 우회할 수 있습니다.

`-f`를 지정하지 않으면 *대체* 참조가 아직 존재하지 않아야 합니다.

대체되는 객체와 대체하는 객체에 다른 제한은 없습니다. 병합 커밋을 병합이 아닌 커밋으로 대체할 수 있으며, 그 반대도 가능합니다.

도달 가능성 순회를 하는 명령(prune, 팩 전송, fsck)을 제외한 모든 Git 명령은 기본적으로 대체 참조를 사용합니다.

*git* 바로 뒤에 `--no-replace-objects` 옵션을 사용하면 어떤 명령에서든 대체 참조의 사용을 비활성화할 수 있습니다.

예를 들어 커밋 *foo*가 커밋 *bar*로 대체되었다면 다음 명령은

```text
$ git --no-replace-objects cat-file commit foo
```

커밋 *foo*에 대한 정보를 보여주고, 다음 명령은

```text
$ git cat-file commit foo
```

커밋 *bar*에 대한 정보를 보여줍니다.

`GIT_NO_REPLACE_OBJECTS` 환경 변수를 설정하면 `--no-replace-objects` 옵션과 같은 효과를 얻을 수 있습니다.

## 옵션

`-f`
`--force`

:   같은 객체에 대한 기존 대체 참조가 있으면 (실패하는 대신) 덮어씁니다.

`-d`
`--delete`

:   주어진 객체의 기존 대체 참조를 삭제합니다.

--edit &lt;object&gt;

:   객체의 내용을 대화형으로 편집합니다. &lt;object&gt;의 기존 내용을 보기 좋게 출력하여 임시 파일에 쓰고, 그 파일에 대해 편집기를 실행한 다음, 결과를 파싱하여 &lt;object&gt;와 같은 타입의 새 객체를 만듭니다. 그런 다음 &lt;object&gt;를 새로 만든 객체로 대체하는 대체 참조를 만듭니다. 편집기를 선택하는 방법은 [git-var(1)](git-var.md)를 참고하세요.

`--raw`

:   편집할 때 보기 좋게 출력한 내용이 아니라 객체의 원시 내용을 제공합니다. 현재는 트리에만 영향을 주며, 트리는 바이너리 형식으로 표시됩니다. 이는 다루기 더 어렵지만, 너무 손상되어 보기 좋게 출력할 수 없는 트리를 복구할 때 도움이 될 수 있습니다. 바이너리 데이터를 깨끗하게 읽고 쓰도록 편집기를 구성해야 할 수 있다는 점에 유의하세요.

--graft &lt;commit&gt; [&lt;parent&gt;…]

:   그래프트(graft) 커밋을 만듭니다. 부모가 &lt;commit&gt;의 부모 대신 [&lt;parent&gt;…]가 된다는 점을 제외하고 &lt;commit&gt;과 내용이 같은 새 커밋이 만들어집니다. 그런 다음 &lt;commit&gt;을 새로 만든 커밋으로 대체하는 대체 참조를 만듭니다. `$GIT_DIR/info/grafts` 파일을 변환하여 대체 참조를 대신 사용하려면 `--convert-graft-file`을 사용하세요.

`--convert-graft-file`

:   `$GIT_DIR/info/grafts`의 모든 항목에 대해 그래프트 커밋을 만들고, 성공하면 그 파일을 삭제합니다. 이제는 사용 중단된 그래프트 파일에서 벗어나는 사용자의 전환을 돕기 위한 것입니다.

-l &lt;pattern&gt;
--list &lt;pattern&gt;

:   주어진 패턴과 일치하는 객체(패턴을 지정하지 않으면 모든 객체)의 대체 참조를 나열합니다. 인수 없이 "git replace"를 입력해도 모든 대체 참조를 나열합니다.

`--format=<format>`

:   나열할 때 지정한 &lt;format&gt;을 사용합니다. *short*, *medium*, *long* 중 하나일 수 있습니다. 생략하면 형식의 기본값은 *short*입니다.

## 형식

다음 형식을 사용할 수 있습니다.

- *short*: &lt;replaced-sha1&gt;
- *medium*: &lt;replaced-sha1&gt; → &lt;replacement-sha1&gt;
- *long*: &lt;replaced-sha1&gt; (&lt;replaced-type&gt;) → &lt;replacement-sha1&gt; (&lt;replacement-type&gt;)

## 대체 객체 만들기

다른 git 명령 중에서도 [git-hash-object(1)](git-hash-object.md), [git-rebase(1)](git-rebase.md), [git-filter-repo](https://github.com/newren/git-filter-repo)를 사용하여 기존 객체에서 대체 객체를 만들 수 있습니다. *git replace*에서 `--edit` 옵션을 사용하여 기존 객체를 편집해 대체 객체를 만들 수도 있습니다.

일련의 커밋에 속한 여러 블롭, 트리 또는 커밋을 대체하려면, 대체용 커밋을 일렬로 만든 다음 대상 커밋 열의 끝에 있는 커밋만 대체용 커밋 열의 끝에 있는 커밋으로 대체하면 될 수도 있습니다.

## 버그

대체된 블롭이나 트리를 그것을 대체하는 것과 비교하면 제대로 동작하지 않습니다. 또한 `git reset --hard`를 사용하여 대체된 커밋으로 돌아가면, 브랜치가 대체된 커밋이 아니라 대체하는 커밋으로 이동합니다.

*git rev-list*를 사용할 때 보류 중인 객체와 관련된 다른 문제가 있을 수 있습니다.

## 주의 사항

대체 객체나 커밋 그래프트가 존재하면 커밋 그래프(commit-graph)의 읽기와 쓰기가 꺼지며, 이로 인해 성능 문제가 발생할 수 있습니다. [git-commit-graph(1)](git-commit-graph.md)를 참고하세요.

## 함께 보기

[git-hash-object(1)](git-hash-object.md) [git-rebase(1)](git-rebase.md) [git-tag(1)](git-tag.md) [git-branch(1)](git-branch.md) [git-commit(1)](git-commit.md) [git-var(1)](git-var.md) [git(1)](git.md) [git-filter-repo](https://github.com/newren/git-filter-repo)

## GIT

[git(1)](git.md) 모음의 일부입니다.

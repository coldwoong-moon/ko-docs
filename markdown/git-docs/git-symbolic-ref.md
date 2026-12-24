<!-- 원문: https://git-scm.com/docs/git-symbolic-ref | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-symbolic-ref(1)

## 이름

git-symbolic-ref - 심볼릭 참조 읽기, 수정, 삭제하기

## 개요

```text
git symbolic-ref [-m <reason>] <name> <ref>
git symbolic-ref [-q] [--short] [--no-recurse] <name>
git symbolic-ref --delete [-q] <name>
```

## 설명

인수를 하나 지정하면, 주어진 심볼릭 참조가 어떤 브랜치 헤드를 참조하는지 읽어 `.git/` 디렉터리에 상대적인 경로를 출력합니다. 보통 작업 트리가 어떤 브랜치에 있는지 확인하기 위해 `HEAD`를 &lt;name&gt; 인수로 지정합니다.

인수를 두 개 지정하면, 주어진 브랜치 &lt;ref&gt;를 가리키도록 심볼릭 참조 &lt;name&gt;을 생성하거나 갱신합니다.

`--delete`와 추가 인수를 지정하면, 주어진 심볼릭 참조를 삭제합니다.

심볼릭 참조는 `ref: refs/`로 시작하는 문자열을 저장하는 일반 파일입니다. 예를 들어 `.git/HEAD`는 내용이 `ref: refs/heads/master`인 일반 파일입니다.

## 옵션

`-d`
`--delete`

:   심볼릭 참조 &lt;name&gt;을 삭제합니다.

`-q`
`--quiet`

:   &lt;name&gt;이 심볼릭 참조가 아니라 분리된 HEAD이면 오류 메시지를 표시하지 않고, 대신 0이 아닌 상태로 조용히 종료합니다.

`--short`

:   &lt;name&gt;의 값을 심볼릭 참조로 표시할 때 값을 줄이려고 시도합니다. 예를 들어 `refs/heads/master`를 `master`로 줄입니다.

`--recurse`
`--no-recurse`

:   &lt;name&gt;의 값을 심볼릭 참조로 표시할 때 &lt;name&gt;이 다른 심볼릭 참조를 참조하면, 결과가 더 이상 심볼릭 참조를 가리키지 않을 때까지 심볼릭 참조의 체인을 따라갑니다(`--recurse`, 기본값). `--no-recurse`는 심볼릭 참조를 한 단계만 역참조한 후 멈춥니다.

`-m`

:   &lt;name&gt;의 reflog를 &lt;reason&gt;으로 갱신합니다. 심볼릭 참조를 생성하거나 갱신할 때만 유효합니다.

## 참고

과거에 `.git/HEAD`는 `refs/heads/master`를 가리키는 심볼릭 링크였습니다. 다른 브랜치로 전환하려면 `ln -sf refs/heads/newbranch .git/HEAD`를 실행했고, 어느 브랜치에 있는지 알아내려면 `readlink .git/HEAD`를 실행했습니다. 그러나 심볼릭 링크는 완전히 이식 가능하지 않으므로 이제 사용 중단되었으며, 기본적으로 (위에서 설명한) 심볼릭 참조가 사용됩니다.

*git symbolic-ref*는 심볼릭 참조의 내용이 올바르게 출력되면 상태 0으로, 요청한 이름이 심볼릭 참조가 아니면 상태 1로, 다른 오류가 발생하면 128로 종료합니다.

## 함께 보기

[git-update-ref(1)](git-update-ref.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.

<!-- 원문: https://git-scm.com/docs/git-cherry | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-cherry(1)

## 이름

git-cherry - 아직 업스트림에 적용되지 않은 커밋 찾기

## 개요

```text
git cherry [-v] [<upstream> [<head> [<limit>]]]
```

## 설명

`<limit>..<head>` 범위의 커밋과 동등한 커밋이 `<head>..<upstream>`에 있는지 확인합니다.

동등성 검사는 공백과 줄 번호를 제거한 후의 diff를 기준으로 합니다. 따라서 git-cherry는 [git-cherry-pick(1)](git-cherry-pick.md), [git-am(1)](git-am.md) 또는 [git-rebase(1)](git-rebase.md)를 통해 커밋이 "복사된" 경우를 감지합니다.

`<limit>..<head>`에 있는 모든 커밋의 SHA1을 출력하되, &lt;upstream&gt;에 동등한 커밋이 있는 커밋에는 `-`를, 없는 커밋에는 `+`를 앞에 붙입니다.

## 옵션

`-v`

:   SHA1 옆에 커밋 제목을 표시합니다.

`<upstream>`

:   동등한 커밋을 검색할 업스트림 브랜치입니다. 기본값은 HEAD의 업스트림 브랜치입니다.

`<head>`

:   작업 브랜치이며, 기본값은 HEAD입니다.

`<limit>`

:   limit까지의(limit 포함) 커밋은 보고하지 않습니다.

## 예제

### 패치 작업 흐름

git-cherry는 패치 기반 작업 흐름([gitworkflows(7)](gitworkflows.md) 참고)에서 일련의 패치가 업스트림 유지보수 담당자에 의해 적용되었는지 확인하는 데 자주 사용됩니다. 이런 작업 흐름에서는 다음과 같이 토픽 브랜치를 만들어 보낼 수 있습니다.

```text
$ git checkout -b topic origin/master
# work and create some commits
$ git format-patch origin/master
$ git send-email ... 00*
```

나중에 (여전히 `topic`에서) 다음과 같이 하여 변경이 적용되었는지 확인할 수 있습니다.

```text
$ git fetch  # update your notion of origin/master
$ git cherry -v
```

### 구체적인 예제

topic이 세 개의 커밋으로 이루어져 있고 유지보수 담당자가 그중 두 개를 적용했다면 상황은 다음과 같을 수 있습니다.

```text
$ git log --graph --oneline --decorate --boundary origin/master...topic
* 7654321 (origin/master) upstream tip commit
[... snip some other commits ...]
* cccc111 cherry-pick of C
* aaaa111 cherry-pick of A
[... snip a lot more that has happened ...]
| * cccc000 (topic) commit C
| * bbbb000 commit B
| * aaaa000 commit A
|/
o 1234567 branch point
```

이런 경우 git-cherry는 아직 적용되지 않은 것을 간결하게 요약하여 보여 줍니다.

```text
$ git cherry origin/master topic
- cccc000... commit C
+ bbbb000... commit B
- aaaa000... commit A
```

여기서 커밋 A와 C(`-`로 표시됨)는 `origin/master` 위로 리베이스할 때 `topic` 브랜치에서 제외할 수 있지만, 커밋 B(`+`로 표시됨)는 `origin/master`에 적용되도록 보내기 위해 계속 유지해야 한다는 것을 알 수 있습니다.

### limit 사용하기

선택적 &lt;limit&gt;는 topic이 업스트림에 없는 다른 작업을 기반으로 하는 경우에 유용합니다. 앞의 예제를 확장하면 다음과 같을 수 있습니다.

```text
$ git log --graph --oneline --decorate --boundary origin/master...topic
* 7654321 (origin/master) upstream tip commit
[... snip some other commits ...]
* cccc111 cherry-pick of C
* aaaa111 cherry-pick of A
[... snip a lot more that has happened ...]
| * cccc000 (topic) commit C
| * bbbb000 commit B
| * aaaa000 commit A
| * 0000fff (base) unpublished stuff F
[... snip ...]
| * 0000aaa unpublished stuff A
|/
o 1234567 merge-base between upstream and topic
```

`base`를 limit로 지정하면 `base`와 `topic` 사이의 커밋을 나열하지 않을 수 있습니다.

```text
$ git cherry origin/master topic base
- cccc000... commit C
+ bbbb000... commit B
- aaaa000... commit A
```

## 함께 보기

[git-patch-id(1)](git-patch-id.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.

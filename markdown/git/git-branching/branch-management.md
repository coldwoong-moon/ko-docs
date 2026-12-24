<!-- 원문: https://git-scm.com/book/en/v2/Git-Branching-Branch-Management | Git (Pro Git) 2판 | 라이선스: CC BY-NC-SA 3.0 | 번역 상태: 완료 -->

# 브랜치 관리

지금까지 브랜치를 만들고, Merge 하고, 삭제하는 방법에 대해서 살펴봤다. 브랜치를 관리하는 데 필요한 다른 명령도 살펴보자.

`git branch` 명령은 단순히 브랜치를 만들고 삭제하는 것이 아니다.
아무런 옵션 없이 실행하면 브랜치의 목록을 보여준다.

```
$ git branch
  iss53
* master
  testing
```

`*` 기호가 붙어 있는 `master` 브랜치는 현재 Checkout 해서 작업하는 브랜치를 나타낸다.
즉, 지금 수정한 내용을 커밋하면 `master` 브랜치에 커밋되고 포인터가 앞으로 한 단계 나아간다.
`git branch -v` 명령을 실행하면 브랜치마다 마지막 커밋 메시지도 함께 보여준다.

```
$ git branch -v
  iss53   93b412c Fix javascript issue
* master  7a98805 Merge branch 'iss53'
  testing 782fd34 Add scott to the author list in the readme
```

각 브랜치가 지금 어떤 상태인지 확인하기에 좋은 옵션도 있다. 현재 Checkout 한 브랜치를 기준으로 `--merged` 와 `--no-merged` 옵션을 사용하여 Merge 된 브랜치인지 그렇지 않은지 필터링해 볼 수 있다.
`git branch --merged` 명령으로 이미 Merge 한 브랜치 목록을 확인한다.

```
$ git branch --merged
  iss53
* master
```

`iss53` 브랜치는 앞에서 이미 Merge 했기 때문에 목록에 나타난다.
`*` 기호가 붙어 있지 않은 브랜치는 `git branch -d` 명령으로 삭제해도 되는 브랜치다. 이미 다른 브랜치와 Merge 했기 때문에 삭제해도 정보를 잃지 않는다.

반대로 현재 Checkout 한 브랜치에 Merge 하지 않은 브랜치를 살펴보려면 `git branch --no-merged` 명령을 사용한다.

```
$ git branch --no-merged
  testing
```

위에는 없었던 다른 브랜치가 보인다.
아직 Merge 하지 않은 커밋을 담고 있기 때문에 `git branch -d` 명령으로 삭제되지 않는다.

```
$ git branch -d testing
error: The branch 'testing' is not fully merged.
If you are sure you want to delete it, run 'git branch -D testing'.
```

Merge 하지 않은 브랜치를 강제로 삭제하려면 `-D` 옵션으로 삭제한다.

팁

위에서 설명한 `--merged`, `--no-merged` 옵션을 사용할 때 커밋이나 브랜치 이름을 지정해주지 않으면 *현재* 브랜치를 기준으로 Merge 되거나 Merge 되지 않은 내용을 출력한다.

위 명령을 사용할 때 특정 브랜치를 기준으로 Merge 되거나 혹은 Merge 되지 않은 브랜치 정보를 살펴보려면 명령에 브랜치 이름을 지정해주면 된다. 예를 들어 `master` 브랜치에 아직 Merge되지 않은 브랜치를 살펴보려면 다음과 같은 명령을 실행한다.

```
$ git checkout testing
$ git branch --no-merged master
  topicA
  featureB
```

## 브랜치 이름 변경하기

주의

다른 협업자가 아직 사용하고 있는 브랜치의 이름을 변경하지 말자.
[master 브랜치 이름 변경하기](#_changing_master) 절을 읽지 않고 master/main/mainline 같은 브랜치의 이름을 변경하지 말자.

`bad-branch-name` 이라는 브랜치가 있고, 히스토리를 모두 유지하면서 `corrected-branch-name` 으로 변경하고 싶다고 하자.
리모트(GitHub, GitLab, 다른 서버)에 있는 브랜치의 이름도 변경하고 싶다.
어떻게 할까?

`git branch --move` 명령으로 로컬에서 브랜치의 이름을 변경한다.

```
$ git branch --move bad-branch-name corrected-branch-name
```

이렇게 하면 `bad-branch-name` 이 `corrected-branch-name` 으로 바뀌지만, 이 변경은 아직 로컬에만 적용된 상태다.
다른 사람이 리모트에서 수정된 브랜치를 볼 수 있도록 Push 한다.

```
$ git push --set-upstream origin corrected-branch-name
```

지금 상태를 간단히 살펴보자.

```
$ git branch --all
* corrected-branch-name
  main
  remotes/origin/bad-branch-name
  remotes/origin/corrected-branch-name
  remotes/origin/main
```

현재 `corrected-branch-name` 브랜치에 있고 이 브랜치는 리모트에도 있다.
하지만 이름이 잘못된 브랜치도 리모트에 여전히 남아 있다. 아래 명령을 실행하여 삭제할 수 있다.

```
$ git push origin --delete bad-branch-name
```

이제 잘못된 브랜치 이름이 수정된 브랜치 이름으로 완전히 바뀌었다.

### master 브랜치 이름 변경하기

경고

master/main/mainline/default 같은 브랜치의 이름을 변경하면 저장소가 사용하는 통합 기능, 서비스, 도우미 유틸리티, 빌드/릴리즈 스크립트가 동작하지 않게 된다.
변경하기 전에 반드시 협업자들과 상의하자.
또한 저장소를 철저히 검색하여 코드와 스크립트에서 이전 브랜치 이름을 참조하는 부분을 모두 업데이트하자.

아래 명령으로 로컬 `master` 브랜치의 이름을 `main` 으로 변경한다.

```
$ git branch --move master main
```

로컬 `master` 브랜치는 `main` 브랜치로 이름이 변경됐기 때문에 더는 존재하지 않는다.

다른 사람이 새 `main` 브랜치를 볼 수 있게 하려면 리모트에 Push 해야 한다.
이렇게 하면 이름을 변경한 브랜치를 리모트에서 사용할 수 있다.

```
$ git push --set-upstream origin main
```

이제 아래와 같은 상태가 된다.

```
$ git branch --all
* main
  remotes/origin/HEAD -> origin/master
  remotes/origin/main
  remotes/origin/master
```

로컬 `master` 브랜치는 `main` 브랜치로 바뀌었으므로 사라졌다.
`main` 브랜치는 리모트에 있다.
하지만 이전 `master` 브랜치도 리모트에 여전히 남아 있다.
몇 가지를 더 변경할 때까지 다른 협업자들은 계속 `master` 브랜치를 작업의 기반으로 사용할 것이다.

이제 전환을 마치려면 몇 가지 작업이 더 필요하다.

- 이 프로젝트에 의존하는 모든 프로젝트의 코드와 설정을 업데이트해야 한다.
- 테스트 실행기 설정 파일을 업데이트한다.
- 빌드 스크립트와 릴리즈 스크립트를 조정한다.
- 저장소 호스트에서 기본 브랜치, Merge 규칙, 그 밖에 브랜치 이름과 관련된 설정을 새 브랜치로 변경한다.
- 문서에서 이전 브랜치를 참조하는 부분을 업데이트한다.
- 이전 브랜치를 대상으로 하는 Pull Request를 닫거나 Merge 한다.

이 작업을 모두 마치고 `main` 브랜치가 `master` 브랜치와 똑같이 동작한다고 확신한다면 `master` 브랜치를 삭제할 수 있다.

```
$ git push origin --delete master
```

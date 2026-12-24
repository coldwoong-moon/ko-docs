<!-- 원문: https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell | Git (Pro Git) 2판 | 라이선스: CC BY-NC-SA 3.0 | 번역 상태: 완료 -->

# 브랜치란 무엇인가

Git이 브랜치를 다루는 과정을 이해하려면 우선 Git이 데이터를 어떻게 저장하는지 알아야 한다.

Git은 데이터를 Change Set이나 변경사항(Diff)으로 기록하지 않고 일련의 스냅샷으로 기록한다는 것을 [Git이란?](../getting-started/what-is-git.md) 에서 보여줬다.

커밋하면 Git은 현 Staging Area에 있는 데이터의 스냅샷에 대한 포인터, 저자나 커밋 메시지 같은 메타데이터, 이전 커밋에 대한 포인터 등을 포함하는 커밋 개체(커밋 Object)를 저장한다.
이전 커밋 포인터가 있어서 현재 커밋이 무엇을 기준으로 바뀌었는지를 알 수 있다. 최초 커밋을 제외한 나머지 커밋은 이전 커밋 포인터가 적어도 하나씩 있고 브랜치를 합친 Merge 커밋 같은 경우에는 이전 커밋 포인터가 여러 개 있다.

파일이 3개 있는 디렉토리가 하나 있고 이 파일을 Staging Area에 저장하고 커밋하는 예제를 살펴 보자.
파일을 Stage 하면 Git 저장소에 파일을 저장하고(Git은 이것을 Blob이라고 부른다) Staging Area에 해당 파일의 체크섬을 저장한다([Git이란?](../getting-started/what-is-git.md) 에서 살펴본 SHA-1을 사용한다).

```
$ git add README test.rb LICENSE
$ git commit -m 'Initial commit'
```

`git commit` 으로 커밋하면 먼저 루트 디렉토리와 각 하위 디렉토리의 트리 개체를 체크섬과 함께 저장소에 저장한다.
그다음에 커밋 개체를 만들고 메타데이터와 루트 디렉토리 트리 개체를 가리키는 포인터 정보를 커밋 개체에 넣어 저장한다. 그래서 필요하면 언제든지 스냅샷을 다시 만들 수 있다.

이 작업을 마치고 나면 Git 저장소에는 다섯 개의 데이터 개체가 생긴다. 각 파일에 대한 Blob 세 개, 파일과 디렉토리 구조가 들어 있는 트리 개체 하나, 메타데이터와 루트 트리를 가리키는 포인터가 담긴 커밋 개체 하나이다.

![커밋과 트리 데이터](../../../git/images/commit-and-tree.png.webp)

그림 9. 커밋과 트리 데이터

다시 파일을 수정하고 커밋하면 이전 커밋이 무엇인지도 저장한다.

![커밋과 이전 커밋](../../../git/images/commits-and-parents.png.webp)

그림 10. 커밋과 이전 커밋

Git의 브랜치는 커밋 사이를 가볍게 이동할 수 있는 어떤 포인터 같은 것이다.
기본적으로 Git은 `master` 브랜치를 만든다.
처음 커밋하면 이 `master` 브랜치가 생성된 커밋을 가리킨다.
이후 커밋을 만들면 `master` 브랜치는 자동으로 가장 마지막 커밋을 가리킨다.

참고

Git 버전 관리 시스템에서 “master” 브랜치는 특별하지 않다.
다른 브랜치와 다른 것이 없다.
다만 모든 저장소에서 “master” 브랜치가 존재하는 이유는 `git init` 명령으로 초기화할 때 자동으로 만들어진 이 브랜치를 애써 다른 이름으로 변경하지 않기 때문이다.

![브랜치와 커밋 히스토리](../../../git/images/branch-and-history.png.webp)

그림 11. 브랜치와 커밋 히스토리

## 새 브랜치 생성하기

브랜치를 하나 새로 만들면 어떨까.
브랜치를 하나 만들어서 놀자.
아래와 같이 `git branch` 명령으로
`testing` 브랜치를 만든다.

```
$ git branch testing
```

새로 만든 브랜치도 지금 작업하고 있던 마지막 커밋을 가리킨다.

![한 커밋 히스토리를 가리키는 두 브랜치](../../../git/images/two-branches.png.webp)

그림 12. 한 커밋 히스토리를 가리키는 두 브랜치

지금 작업 중인 브랜치가 무엇인지 Git은 어떻게 파악할까.
다른 버전 관리 시스템과는 달리 Git은 'HEAD’라는 특수한 포인터가 있다.
이 포인터는 지금 작업하는 로컬 브랜치를 가리킨다.
브랜치를 새로 만들었지만,
Git은 아직 `master` 브랜치를 가리키고 있다.
`git branch` 명령은 브랜치를 만들기만 하고 브랜치를 옮기지 않는다.

![현재 작업 중인 브랜치를 가리키는 HEAD](../../../git/images/head-to-master.png.webp)

그림 13. 현재 작업 중인 브랜치를 가리키는 HEAD

`git log` 명령에 `--decorate` 옵션을 사용하면 쉽게 브랜치가 어떤 커밋을 가리키는지도 확인할 수 있다.

```
$ git log --oneline --decorate
f30ab (HEAD -> master, testing) Add feature #32 - ability to add new formats to the central interface
34ac2 Fix bug #1328 - stack overflow under certain conditions
98ca9 Initial commit
```

“master” 와 “testing” 이라는 브랜치가 `f30ab` 커밋 옆에 위치하여 이런식으로 브랜치가 가리키는 커밋을 확인할 수 있다.

## 브랜치 이동하기

`git checkout` 명령으로 다른 브랜치로 이동할 수 있다.
한번 `testing` 브랜치로 바꿔보자.

```
$ git checkout testing
```

이렇게 하면 HEAD는 testing 브랜치를 가리킨다.

![HEAD는 testing 브랜치를 가리킴](../../../git/images/head-to-testing.png.webp)

그림 14. HEAD는 testing 브랜치를 가리킴

자, 이제 핵심이 보일 거다!
커밋을 새로 한 번 해보자.

```
$ vim test.rb
$ git commit -a -m 'Make a change'
```

![HEAD가 가리키는 testing 브랜치가 새 커밋을 가리킴](../../../git/images/advance-testing.png.webp)

그림 15. HEAD가 가리키는 testing 브랜치가 새 커밋을 가리킴

이 부분이 흥미롭다. 새로 커밋해서 `testing` 브랜치는 앞으로 이동했다. 하지만, `master` 브랜치는 여전히 이전 커밋을 가리킨다.
`master` 브랜치로 되돌아가보자.

```
$ git checkout master
```

참고

`git log` 는 *항상* *모든* 브랜치를 보여주지는 않는다

지금 `git log` 를 실행하면 방금 만든 "testing" 브랜치가 출력에 나타나지 않아서 어디로 갔는지 궁금할 수 있다.

브랜치가 사라진 것은 아니다. Git은 사용자가 그 브랜치에 관심이 있다는 것을 모르기 때문에 관심이 있을 거라고 생각하는 것만 보여주려 한다.
다시 말해 `git log` 는 기본적으로 Checkout 한 브랜치 아래의 커밋 히스토리만 보여준다.

원하는 브랜치의 커밋 히스토리를 보려면 `git log testing` 처럼 명시적으로 지정해야 한다.
모든 브랜치를 보려면 `git log` 명령에 `--all` 을 추가한다.

![HEAD가 Checkout 한 브랜치로 이동함](../../../git/images/checkout-master.png.webp)

그림 16. HEAD가 Checkout 한 브랜치로 이동함

방금 실행한 명령이 한 일은 두 가지다.
`master` 브랜치가 가리키는 커밋을 HEAD가 가리키게 하고 워킹 디렉토리의 파일도 그 시점으로 되돌려 놓았다.
앞으로 커밋을 하면 다른 브랜치의 작업들과 별개로 진행되기 때문에
`testing` 브랜치에서 임시로 작업하고 원래 `master` 브랜치로 돌아와서 하던 일을 계속할 수 있다.

참고

브랜치를 이동하면 워킹 디렉토리의 파일이 변경된다

브랜치를 이동하면 워킹 디렉토리의 파일이 변경된다는 점을 기억해두어야 한다.
이전에 작업했던 브랜치로 이동하면 워킹 디렉토리의 파일은 그 브랜치에서 가장 마지막으로 했던 작업 내용으로 변경된다.
파일 변경시 문제가 있어 브랜치를 이동시키는게 불가능한 경우 Git은 브랜치 이동 명령을 수행하지 않는다.

파일을 수정하고 다시 커밋을 해보자.

```
$ vim test.rb
$ git commit -a -m 'Make other changes'
```

프로젝트 히스토리는 분리돼 진행한다([갈라지는 브랜치](#divergent_history)).
우리는 브랜치를 하나 만들어 그 브랜치에서 일을 좀 하고, 다시 원래 브랜치로 되돌아와서 다른 일을 했다.
두 작업 내용은 서로 독립적으로 각 브랜치에 존재한다. 커밋 사이를 자유롭게 이동하다가 때가 되면 두 브랜치를 Merge 한다.
간단히 `branch`, `checkout`, `commit` 명령을 써서 말이다.

![갈라지는 브랜치](../../../git/images/advance-master.png.webp)

그림 17. 갈라지는 브랜치

`git log` 명령으로 쉽게 확인할 수 있다.
현재 브랜치가 가리키고 있는 히스토리가 무엇이고 어떻게 갈라져 나왔는지 보여준다. `git log --oneline --decorate --graph --all` 이라고 실행하면 히스토리를 출력한다.

```
$ git log --oneline --decorate --graph --all
* c2b9e (HEAD, master) Make other changes
| * 87ab2 (testing) Make a change
|/
* f30ab Add feature #32 - ability to add new formats to the central interface
* 34ac2 Fix bug #1328 - stack overflow under certain conditions
* 98ca9 Initial commit of my project
```

실제로 Git의 브랜치는 어떤 한 커밋을 가리키는 40글자의 SHA-1 체크섬 파일에 불과하기 때문에 만들기도 쉽고 지우기도 쉽다.
새로 브랜치를 하나 만드는 것은 41바이트 크기의 파일을(40자와 줄 바꿈 문자) 하나 만드는 것에 불과하다.

브랜치가 필요할 때 프로젝트를 통째로 복사해야 하는 다른 버전 관리 도구와 Git의 차이는 극명하다.
통째로 복사하는 작업은 프로젝트 크기에 따라 다르겠지만 수십 초에서 수십 분까지 걸린다. 그에 비해 Git은 순식간이다.
게다가 커밋을 할 때마다 이전 커밋의 정보를 저장하기 때문에 Merge 할 때 어디서부터(Merge Base) 합쳐야 하는지 안다.
이런 특징은 개발자들이 수시로 브랜치를 만들어 사용하게 한다.

이제 왜 그렇게 브랜치를 수시로 만들고 사용해야 하는지 알아보자.

참고

브랜치를 만들면서 동시에 Checkout 하기

새 브랜치를 만들면서 동시에 그 브랜치로 전환하고 싶은 경우가 많다. `git checkout -b <newbranchname>` 으로 이를 한 번에 할 수 있다.

참고

Git 2.23 버전부터는 `git checkout` 대신 `git switch` 를 사용하여 아래와 같은 일을 할 수 있다.

- 기존 브랜치로 전환한다: `git switch testing-branch`.
- 새 브랜치를 만들고 그 브랜치로 전환한다: `git switch -c new-branch`.
  `-c` 플래그는 create를 뜻하며, 전체 플래그 `--create` 를 사용할 수도 있다.
- 이전에 Checkout 했던 브랜치로 돌아간다: `git switch -`.

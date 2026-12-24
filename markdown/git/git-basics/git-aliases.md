<!-- 원문: https://git-scm.com/book/en/v2/Git-Basics-Git-Aliases | Git (Pro Git) 2판 | 라이선스: CC BY-NC-SA 3.0 | 번역 상태: 완료 -->

# Git Alias

다음 장으로 넘어가기 전에, Git을 더 단순하고 쉽고 친숙하게 사용할 수 있게 해 주는 기능인 Alias를 소개하고자 한다.
명확하게 설명하기 위해 이 책의 다른 곳에서는 Alias를 사용하지 않지만, Git을 꾸준히 사용할 생각이라면 Alias는 알아 두어야 한다.

명령을 완벽하게 입력하지 않으면 Git은 알아듣지 못한다.
Git의 명령을 전부 입력하는 것이 귀찮다면 `git config` 를 사용하여 각 명령의 Alias을 쉽게 만들 수 있다.
아래는 Alias을 만드는 예이다.

```
$ git config --global alias.co checkout
$ git config --global alias.br branch
$ git config --global alias.ci commit
$ git config --global alias.st status
```

이제 `git commit` 대신 `git ci` 만으로도 커밋할 수 있다.
Git을 계속 사용한다면 다른 명령어도 자주 사용하게 될 것이다. 주저말고 자주 사용하는 명령은 Alias을 만들어 편하게 사용하시길 바란다.

이미 있는 명령을 편리하고 새로운 명령으로 만들어 사용할 수 있다.
예를 들어 파일을 Unstaged 상태로 변경하는 명령을 만들어서 불편함을 덜 수 있다. 아래와 같이 unstage 라는 Alias을 만든다.

```
$ git config --global alias.unstage 'reset HEAD --'
```

아래 두 명령은 동일한 명령이다.

```
$ git unstage fileA
$ git reset HEAD -- fileA
```

한결 간결해졌다.
추가로 `last` 명령을 만들어 보자:

```
$ git config --global alias.last 'log -1 HEAD'
```

이제 최근 커밋을 좀 더 쉽게 확인할 수 있다.

```
$ git last
commit 66938dae3329c7aebe598c2246a8e6af90d04646
Author: Josh Goebel <dreamer3@example.com>
Date:   Tue Aug 26 19:48:51 2008 +0800

    Test for current head

    Signed-off-by: Scott Chacon <schacon@example.com>
```

이것으로 쉽게 새로운 명령을 만들 수 있다.
그리고 Git의 명령어뿐만 아니라 외부 명령어도 실행할 수 있다.
`!` 를 제일 앞에 추가하면 외부 명령을 실행한다.
커스텀 스크립트를 만들어서 사용할 때 매우 유용하다.
아래 명령은 `git visual` 이라고 입력하면 `gitk` 가 실행된다.

```
$ git config --global alias.visual '!gitk'
```

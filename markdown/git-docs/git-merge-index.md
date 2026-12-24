<!-- 원문: https://git-scm.com/docs/git-merge-index | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-merge-index(1)

## 이름

git-merge-index - 병합이 필요한 파일에 대해 병합 실행

## 개요

```text
git merge-index [-o] [-q] <merge-program> (-a | ( [--] <file>…) )
```

## 설명

인덱스에서 &lt;file&gt;을 찾아 병합 항목이 있으면 해당 파일들의 SHA-1 해시를 인수 1, 2, 3으로(파일이 없으면 빈 인수), &lt;file&gt;을 인수 4로 전달합니다. 세 파일의 파일 모드는 인수 5, 6, 7로 전달합니다.

## 옵션

`--`

:   이후의 인수를 옵션으로 해석하지 않습니다.

`-a`

:   인덱스에서 병합이 필요한 모든 파일에 대해 병합을 실행합니다.

`-o`

:   처음 실패한 병합에서 멈추는 대신 한 번에 모두 처리합니다. 앞선 병합이 오류를 반환해도 병합을 계속하고, 모든 병합이 끝난 뒤에야 오류 코드를 반환합니다.

`-q`

:   병합 프로그램이 실패해도 알리지 않습니다(병합 프로그램의 실패는 보통 병합 중에 충돌이 있었음을 나타냅니다). 자체 메시지를 출력하려는 사용자용 명령을 위한 것입니다.

&lt;file&gt;을 여러 개 지정하거나 -a를 지정하여 *git merge-index*를 호출하면 차례대로 처리하며, 병합이 0이 아닌 종료 코드를 반환할 때만 멈춥니다.

보통은 RCS 패키지의 *merge* 명령을 Git이 흉내 낸 명령을 호출하는 스크립트와 함께 실행합니다.

*git merge-one-file*이라는 예시 스크립트가 배포판에 포함되어 있습니다.

주의 주의 주의! Git의 "병합 객체 순서"는 RCS *merge* 프로그램의 병합 객체 순서와 다릅니다. 위의 순서에서는 원본이 첫 번째입니다. 그러나 3-way 병합 프로그램 *merge*의 인수 순서에서는 원본이 가운데에 옵니다. 이유는 묻지 마세요.

예:

```text
torvalds@ppc970:~/merge-test> git merge-index cat MM
This is MM from the original tree.              # original
This is modified MM in the branch A.            # merge1
This is modified MM in the branch B.            # merge2
This is modified MM in the branch B.            # current contents
```

또는

```text
torvalds@ppc970:~/merge-test> git merge-index cat AA MM
cat: : No such file or directory
This is added AA in the branch A.
This is added AA in the branch B.
This is added AA in the branch B.
fatal: merge program failed
```

후자의 예시는 무엇이든 오류를 반환하면 *git merge-index*가 병합 시도를 멈춘다는 것을 보여 줍니다(즉, AA 파일이 원본에 존재하지 않아 `cat`이 AA 파일에 대해 오류를 반환했으므로, *git merge-index*는 MM을 병합하려는 시도조차 하지 않았습니다).

## GIT

[git(1)](git.md) 모음의 일부입니다.

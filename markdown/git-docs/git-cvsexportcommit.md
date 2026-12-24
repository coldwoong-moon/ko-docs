<!-- 원문: https://git-scm.com/docs/git-cvsexportcommit | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-cvsexportcommit(1)

## 이름

git-cvsexportcommit - 커밋 하나를 CVS 체크아웃으로 내보내기

## 개요

```text
git cvsexportcommit [-h] [-u] [-v] [-c] [-P] [-p] [-a] [-d <cvsroot>]
        [-w <cvs-workdir>] [-W] [-f] [-m <msgprefix>] [<parent-commit>] <commit-id>
```

## 설명

Git의 커밋을 CVS 체크아웃으로 내보내, Git 저장소의 패치를 CVS 저장소에 더 쉽게 병합할 수 있게 합니다.

-w 스위치로 CVS 체크아웃의 이름을 지정하거나 CVS 작업 사본의 루트에서 실행하세요. 후자의 경우 GIT_DIR이 정의되어 있어야 합니다. 아래 예제를 참고하세요.

이 명령은 최대한 안전하게 동작합니다. CVS 체크아웃의 파일이 변경되지 않았고 최신 상태인지 확인하며, 기본적으로 자동 커밋하지 않습니다.

파일 추가, 제거, 그리고 바이너리 파일에 영향을 주는 커밋을 지원합니다.

커밋이 병합 커밋이면 어느 부모를 기준으로 변경 집합을 만들지 *git cvsexportcommit*에 알려 주어야 합니다.

## 옵션

`-c`

:   패치가 깔끔하게 적용되면 자동으로 커밋합니다. 적용에 실패한 헝크가 있거나 다른 문제가 있으면 커밋하지 않습니다.

`-p`

:   패치를 적용할 때 꼼꼼하게(편집증적으로) 처리합니다. patch를 --fuzz=0으로 호출합니다.

`-a`

:   작성자 정보를 추가합니다. 메시지에 Author 줄과 (Author와 다른 경우) Committer를 추가합니다.

`-d`

:   사용할 대체 CVSROOT를 설정합니다. 이는 CVS의 -d 매개변수에 해당합니다. CVS를 비대칭 방식으로 사용하는 경우가 아니라면 보통 이 값을 설정할 필요가 없습니다.

`-f`

:   파일이 최신 상태가 아니어도 병합을 강제합니다.

`-P`

:   직접 부모가 아니더라도 부모 커밋을 강제로 지정합니다.

`-m`

:   커밋 메시지 앞에 제공된 접두사를 붙입니다. 패치 시리즈 등에 유용합니다.

`-u`

:   내보내기를 시도하기 전에 영향을 받는 파일을 CVS 저장소에서 업데이트합니다.

`-k`

:   패치를 적용하기 전에 작업 CVS 체크아웃에서 CVS 키워드 확장을 되돌립니다(예: $Revision: 1.2.3.4$가 $Revision$이 됨).

`-w`

:   내보내기에 사용할 CVS 체크아웃의 위치를 지정합니다. 현재 디렉터리가 Git 저장소 안에 있으면 이 옵션은 실행 전에 GIT_DIR을 설정하지 않아도 됩니다. 기본값은 *cvsexportcommit.cvsdir*의 값입니다.

`-W`

:   현재 작업 디렉터리가 Git 체크아웃일 뿐만 아니라 CVS 체크아웃이기도 하다는 것을 cvsexportcommit에 알립니다. 따라서 Git은 진행하기 전에 작업 디렉터리를 부모 커밋으로 재설정합니다.

`-v`

:   상세하게 출력합니다.

## 구성

cvsexportcommit.cvsdir

:   내보내기에 사용할 CVS 체크아웃의 기본 위치입니다.

## 예제

패치 하나를 CVS에 병합하기

:   <span></span>

    ```text
    $ export GIT_DIR=~/project/.git
    $ cd ~/project_cvs_checkout
    $ git cvsexportcommit -v <commit-sha1>
    $ cvs commit -F .msg <files>
    ```

패치 하나를 CVS에 병합하기(-c와 -w 옵션). 작업 디렉터리는 Git 저장소 안에 있습니다

:   <span></span>

    ```text
            $ git cvsexportcommit -v -c -w ~/project_cvs_checkout <commit-sha1>
    ```

대기 중인 패치를 CVS에 자동으로 병합하기(무엇을 하는지 정말로 아는 경우에만)

:   <span></span>

    ```text
    $ export GIT_DIR=~/project/.git
    $ cd ~/project_cvs_checkout
    $ git cherry cvshead myhead | sed -n 's/^+ //p' | xargs -l1 git cvsexportcommit -c -p -v
    ```

## GIT

[git(1)](git.md) 모음의 일부입니다.

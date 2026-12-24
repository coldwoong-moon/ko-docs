<!-- 원문: https://git-scm.com/docs/gitcvs-migration | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitcvs-migration(7)

## 이름

gitcvs-migration - CVS 사용자를 위한 Git

## 개요

```text
git cvsimport *
```

## 설명

Git은 모든 작업 트리에 프로젝트 이력의 전체 사본을 가진 저장소가 들어 있고, 어떤 저장소도 본질적으로 다른 저장소보다 더 중요하지 않다는 점에서 CVS와 다릅니다. 하지만 사람들이 동기화할 수 있는 단일 공유 저장소를 지정하여 CVS 모델을 흉내 낼 수 있습니다. 이 문서는 그 방법을 설명합니다.

Git에 대한 기본적인 지식이 필요합니다. [gittutorial(7)](gittutorial.md)과 [gitglossary(7)](gitglossary.md)를 읽었다면 충분합니다.

## 공유 저장소를 대상으로 개발하기

호스트 foo.com의 /pub/repo.git에 공유 저장소가 설정되어 있다고 가정합니다. 그러면 개별 커미터는 다음과 같이 ssh로 공유 저장소를 클론하고

```text
$ git clone foo.com:/pub/repo.git/ my-project
$ cd my-project
```

마음껏 작업할 수 있습니다. *cvs update*에 해당하는 명령은 다음과 같습니다.

```text
$ git pull origin
```

이 명령은 클론 작업 이후 다른 사람이 했을 수 있는 모든 작업을 병합합니다. 작업 트리에 커밋되지 않은 변경 사항이 있으면 git pull을 실행하기 전에 먼저 커밋하세요.

!!! note "Note"

    *pull* 명령은 최초의 *git clone* 명령이 설정한 특정 구성 변수 덕분에 어디에서 업데이트를 가져올지 알고 있습니다. 자세한 내용은 [git-config(1)](git-config.md)의 하위 명령 `list`를 참고하세요.

먼저 변경 사항을 커밋한 다음 *git push* 명령을 사용하여 자신의 변경 사항으로 공유 저장소를 업데이트할 수 있습니다.

```text
$ git push origin master
```

그러면 해당 커밋이 공유 저장소로 "푸시"됩니다. 다른 사람이 더 최근에 저장소를 업데이트했다면 *git push*는 *cvs commit*처럼 불평하며, 이 경우 푸시를 다시 시도하기 전에 변경 사항을 풀해야 합니다.

위의 *git push* 명령에서는 업데이트할 원격 브랜치의 이름(`master`)을 지정했습니다. 이를 생략하면 *git push*는 원격 저장소에서 로컬 저장소의 브랜치와 이름이 같은 모든 브랜치를 업데이트하려고 시도합니다. 따라서 마지막 *push*는 공유 저장소에

```text
$ git push origin
$ git push foo.com:/pub/project.git/
```

`master` 이외의 브랜치가 없다면 위 명령 중 어느 것으로든 할 수 있습니다.

## 공유 저장소 설정하기

처음부터 만들었거나 tarball로 만들었거나([gittutorial(7)](gittutorial.md) 참고) 기존 CVS 저장소에서 가져온(다음 절 참고) 프로젝트용 Git 저장소가 이미 있다고 가정합니다.

기존 저장소가 /home/alice/myproject에 있다고 가정합니다. 새 "베어" 저장소(작업 트리가 없는 저장소)를 만들고 프로젝트를 그 안으로 페치합니다.

```text
$ mkdir /pub/my-repo.git
$ cd /pub/my-repo.git
$ git --bare init --shared
$ git --bare fetch /home/alice/myproject master:master
```

다음으로 모든 팀원에게 이 저장소에 대한 읽기/쓰기 권한을 부여합니다. 한 가지 쉬운 방법은 저장소를 호스팅하는 컴퓨터에 대한 ssh 접근 권한을 모든 팀원에게 부여하는 것입니다. 컴퓨터의 전체 셸을 제공하고 싶지 않다면 사용자가 Git 푸시와 풀만 할 수 있게 하는 제한된 셸이 있습니다. [git-shell(1)](git-shell.md)을 참고하세요.

모든 커미터를 같은 그룹에 넣고, 그 그룹이 저장소에 쓸 수 있게 합니다.

```text
$ chgrp -R $group /pub/my-repo.git
```

커미터가 만드는 디렉터리에 다른 그룹 구성원이 쓰고 탐색할 수 있도록, 커미터의 umask가 최대 027인지 확인하세요.

## CVS 아카이브 가져오기

!!! note "Note"

    이 설명에서는 git에 함께 제공되는 `git-cvsimport` 스크립트를 사용하지만, 다른 가져오기 도구가 더 나은 결과를 낼 수도 있습니다. 다른 선택지는 [git-cvsimport(1)](git-cvsimport.md)의 참고를 확인하세요.

먼저 <https://github.com/andreyvit/cvsps>에서 cvsps 버전 2.1 이상을 설치하고 경로에 있는지 확인합니다. 그런 다음 관심 있는 프로젝트의 체크아웃된 CVS 작업 디렉터리로 이동하여 [git-cvsimport(1)](git-cvsimport.md)를 실행합니다.

```text
$ git cvsimport -C <destination> <module>
```

그러면 지정한 CVS 모듈의 Git 아카이브가 &lt;destination&gt; 디렉터리에 만들어지며, 필요하면 디렉터리도 만들어집니다.

임포트는 CVS에서 모든 파일의 모든 리비전을 체크아웃합니다. cvsimport는 초당 평균 20개 정도의 리비전을 처리할 수 있다고 하므로, 중간 규모 프로젝트라면 몇 분 이상 걸리지 않을 것입니다. 더 큰 프로젝트나 원격 저장소는 더 오래 걸릴 수 있습니다.

메인 트렁크는 `origin`이라는 Git 브랜치에 저장되고, 추가 CVS 브랜치는 같은 이름의 Git 브랜치에 저장됩니다. 메인 트렁크의 최신 버전은 `master` 브랜치에도 체크아웃된 상태로 남으므로, 바로 자신의 변경 사항을 추가하기 시작할 수 있습니다.

임포트는 증분 방식이므로 다음 달에 다시 호출하면 그동안 이루어진 모든 CVS 업데이트를 가져옵니다. 이것이 동작하려면 임포트된 브랜치를 수정해서는 안 됩니다. 대신 자신의 변경 사항을 위한 새 브랜치를 만들고, 필요에 따라 임포트된 브랜치를 병합하세요.

공유 저장소를 원한다면 위에서 설명한 대로 임포트된 디렉터리의 베어 클론을 만들어야 합니다. 그런 다음 증분 임포트를 병합할 때는 임포트된 디렉터리를 또 하나의 개발용 클론으로 취급하세요.

## 고급 공유 저장소 관리

Git에서는 특정 시점에 실행될 "훅"이라는 스크립트를 지정할 수 있습니다. 예를 들어 이를 사용하여 공유 저장소에 대한 모든 커밋을 메일링 리스트로 보낼 수 있습니다. [githooks(5)](githooks.md)를 참고하세요.

update 훅을 사용하여 더 세밀한 권한을 강제할 수 있습니다. [update 훅을 사용하여 브랜치 접근 제어하기](https://github.com/git/git/blob/v2.98.0/Documentation/howto/update-hook-example.adoc)를 참고하세요.

## Git 저장소에 CVS 접근 제공하기

개발자가 계속 CVS를 사용할 수 있도록 Git 저장소에 진정한 CVS 접근을 제공할 수도 있습니다. 자세한 내용은 [git-cvsserver(1)](git-cvsserver.md)를 참고하세요.

## 다른 개발 모델

CVS 사용자는 개발자 그룹에게 공통 저장소에 대한 커밋 권한을 주는 데 익숙합니다. 앞에서 보았듯이 Git에서도 이렇게 할 수 있습니다. 하지만 Git의 분산적 특성 덕분에 다른 개발 모델도 가능하므로, 먼저 그중 하나가 프로젝트에 더 잘 맞을지 고려해 보는 것이 좋습니다.

예를 들어 한 사람을 선택하여 프로젝트의 기본 공개 저장소를 관리하게 할 수 있습니다. 그러면 다른 개발자들은 이 저장소를 클론하여 각자 자신의 클론에서 작업합니다. 만족스러운 일련의 변경 사항이 생기면 메인테이너에게 그 변경 사항이 들어 있는 브랜치에서 풀해 달라고 요청합니다. 메인테이너는 변경 사항을 검토하여 기본 저장소로 풀하고, 다른 개발자들은 협조를 유지하기 위해 필요에 따라 기본 저장소에서 풀합니다. 리눅스 커널과 다른 프로젝트들이 이 모델의 변형을 사용합니다.

소규모 그룹이라면 중앙 메인테이너 없이 개발자들이 서로의 저장소에서 변경 사항을 풀하기만 해도 됩니다.

## 함께 보기

[gittutorial(7)](gittutorial.md), [gitdatamodel(7)](gitdatamodel.md), [gitcore-tutorial(7)](gitcore-tutorial.md), [gitglossary(7)](gitglossary.md), [giteveryday(7)](giteveryday.md), [Git 사용자 매뉴얼](user-manual.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.

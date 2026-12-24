<!-- 원문: https://git-scm.com/docs/git-whatchanged | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-whatchanged(1)

## 이름

git-whatchanged - 각 커밋이 도입한 차이와 함께 로그 표시하기

## 개요

```text
git whatchanged <option>…
```

## 경고

`git whatchanged`는 단지 기본값이 다른 `git log`일 뿐이므로 사용 중단되었으며, 향후 Git 버전에서 제거될 예정입니다.

## 설명

커밋 로그와 각 커밋이 도입한 diff 출력을 표시합니다.

새 사용자는 대신 [git-log(1)](git-log.md)를 사용하는 것이 좋습니다. `whatchanged` 명령은 본질적으로 [git-log(1)](git-log.md)와 같지만, 기본적으로 raw 형식의 diff 출력을 표시하고 병합을 건너뜁니다.

```text
git log --raw --no-merges
```

이 명령은 주로 역사적인 이유로 유지되고 있습니다. `git log`가 만들어지기 훨씬 전에 Linux 커널 메일링 리스트를 읽으며 Git을 배운 많은 사람들의 손가락이 이 명령을 입력하도록 길들여져 있기 때문입니다.

## 예제

`git whatchanged -p v2.6.12.. include/scsi drivers/scsi`

:   버전 *v2.6.12* 이후 include/scsi 또는 drivers/scsi 하위 디렉터리의 파일을 하나라도 변경한 커밋을 패치로 표시합니다.

`git whatchanged --since="2 weeks ago" -- gitk`

:   지난 2주 동안 *gitk* 파일에 대한 변경 사항을 표시합니다. *gitk*라는 이름의 **브랜치**와 혼동하지 않으려면 "--"가 필요합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.

<!-- 원문: https://git-scm.com/docs/git-quiltimport | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-quiltimport(1)

## 이름

git-quiltimport - quilt 패치 집합을 현재 브랜치에 적용하기

## 개요

```text
git quiltimport [--dry-run | -n] [--author <author>] [--patches <dir>]
                [--series <file>] [--keep-non-patch]
```

## 설명

quilt 패치 집합을 현재 Git 브랜치에 적용하며, quilt 패치 집합에 있는 패치 경계, 패치 순서, 패치 설명을 보존합니다.

각 패치에 대해 코드는 패치 설명에서 작성자를 추출하려고 시도합니다. 실패하면 --author로 지정한 작성자를 대신 사용합니다. --author 플래그를 지정하지 않았다면 패치 설명을 표시하고, 패치의 작성자를 대화형으로 입력하도록 사용자에게 요청합니다.

패치 설명에서 제목을 찾지 못하면 패치 이름이 Git 설명의 한 줄 제목으로 보존됩니다.

## 옵션

`-n`
`--dry-run`

:   시리즈의 패치를 차례로 살펴보고, 패치를 커밋하는 데 필요한 정보를 모두 찾을 수 없으면 경고합니다. 이 글을 쓰는 시점에는 누락된 작성자 정보에 대해서만 경고합니다.

--author *Author Name &lt;Author Email&gt;*

:   패치 설명에서 작성자 정보를 찾을 수 없을 때 사용할 작성자 이름과 이메일 주소입니다.

--patches &lt;dir&gt;

:   quilt 패치를 찾을 디렉터리입니다.

    패치 디렉터리의 기본값은 *patches* 또는 `$QUILT_PATCHES` 환경 변수의 값입니다.

--series &lt;file&gt;

:   quilt 시리즈 파일입니다.

    시리즈 파일의 기본값은 &lt;patches&gt;/series 또는 `$QUILT_SERIES` 환경 변수의 값입니다.

`--keep-non-patch`

:   *git mailinfo*에 `-b` 플래그를 전달합니다([git-mailinfo(1)](git-mailinfo.md) 참고).

## GIT

[git(1)](git.md) 모음의 일부입니다.

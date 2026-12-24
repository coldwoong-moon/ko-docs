<!-- 원문: https://git-scm.com/docs/git-http-fetch | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-http-fetch(1)

## 이름

git-http-fetch - HTTP를 통해 원격 Git 저장소에서 다운로드하기

## 개요

```text
git http-fetch [-c] [-t] [-a] [-d] [-v] [-w <filename>] [--recover] [--stdin | --packfile=<hash> | <commit>] <URL>
```

## 설명

HTTP를 통해 원격 Git 저장소를 다운로드합니다.

이 명령은 항상 모든 객체를 가져옵니다. 과거에는 다운로드할 객체를 선택하는 세 가지 옵션 `-a`, `-c`, `-t`가 있었습니다. 이제 이 옵션들은 조용히 무시됩니다.

## 옵션

commit-id

:   풀할 해시 또는 [URL]/refs/ 아래의 파일 이름입니다.

`-a`
`-c`
`-t`

:   이 옵션들은 역사적인 이유로 무시됩니다.

`-v`

:   다운로드되는 항목을 보고합니다.

-w &lt;filename&gt;

:   전송이 완료된 후 로컬 쪽의 $GIT_DIR/refs/&lt;filename&gt; 아래에 있는 지정한 파일 이름에 commit-id를 기록합니다.

`--stdin`

:   명령줄의 커밋 id 대신(이 경우 커밋 id는 기대되지 않음), *git http-fetch*는 표준 입력에서 다음 형식의 줄을 기대합니다.

    ```text
    <commit-id>['\t'<filename-as-in--w>]
    ```

`--packfile=<hash>`

:   내부 전용입니다. 명령줄의 커밋 id 대신(이 경우 커밋 id는 기대되지 않음), *git http-fetch*는 주어진 URL에서 팩 파일을 직접 페치하고 index-pack을 사용하여 해당하는 .idx 파일과 .keep 파일을 생성합니다. 해시는 임시 파일의 이름을 결정하는 데 사용됩니다. 팩 해시일 필요는 없지만, 재개할 수 있도록 팩 내용을 고유하게 식별해야 합니다. index-pack의 출력은 표준 출력에 출력됩니다. 하나 이상의 --index-pack-arg 옵션이 필요합니다.

`--index-pack-arg=<arg>`

:   내부 전용입니다. 첫 번째 인스턴스는 다운로드한 팩의 내용에 대해 실행할 명령을 지정합니다. 이후 인스턴스는 그 명령의 인수를 지정합니다.

`--recover`

:   대상에서 도달 가능한 모든 것이 페치되었는지 검증합니다. 이전 페치가 중단된 후에 사용합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.

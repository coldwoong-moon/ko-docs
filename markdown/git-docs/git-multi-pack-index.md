<!-- 원문: https://git-scm.com/docs/git-multi-pack-index | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-multi-pack-index(1)

## 이름

git-multi-pack-index - 다중 팩 인덱스(multi-pack-index) 쓰기 및 확인

## 개요

```text
git multi-pack-index [<options>] write [--preferred-pack=<pack>]
                         [--[no-]bitmap] [--[no-]incremental] [--[no-]stdin-packs]
                         [--refs-snapshot=<path>] [--[no-]write-chain-file]
                         [--base=<checksum>]
git multi-pack-index [<options>] compact [--[no-]incremental]
                         [--[no-]bitmap] [--base=<checksum>] [--[no-]write-chain-file]
                         <from> <to>
git multi-pack-index [<options>] verify
git multi-pack-index [<options>] expire
git multi-pack-index [<options>] repack [--batch-size=<size>]
```

## 설명

다중 팩 인덱스(MIDX) 파일을 쓰거나 확인합니다.

## 옵션

다음 명령줄 옵션은 모든 하위 명령에 적용됩니다.

`--object-dir=<dir>`

:   Git 객체의 위치로 지정한 디렉터리를 사용합니다. 현재 MIDX 파일은 `<dir>/packs/multi-pack-index`에서, 인덱싱할 팩 파일은 `<dir>/packs`에서 확인합니다.

    `<dir>`은 현재 저장소의 alternate여야 합니다.

`--progress`
`--no-progress`

:   진행 상황 표시를 명시적으로 켜거나 끕니다. 둘 다 지정하지 않으면 표준 오류가 터미널에 연결된 경우 진행 상황을 표시합니다. 하위 명령 `write`, `verify`, `expire`, `repack`에서 지원합니다.

다음 하위 명령을 사용할 수 있습니다.

write

:   새 MIDX 파일을 씁니다. `write` 하위 명령에는 다음 옵션을 사용할 수 있습니다.

    `--preferred-pack=<pack>`

    :   지정하면, 이 팩에 있는 객체의 추가 사본이 다른 팩에도 있을 때 이 팩을 우선하여 동점을 처리합니다. 선호 팩에 없는 객체의 동점은 항상 mtime이 가장 큰 팩에 있는 사본을 우선하여 처리합니다. 지정하지 않으면 기본적으로 mtime이 가장 작은 팩을 사용합니다. 선호 팩에는 객체가 하나 이상 있어야 합니다.

    `--[no-]bitmap`

    :   다중 팩 비트맵을 쓸지 여부를 제어합니다.

    `--stdin-packs`

    :   표준 입력으로 제공된, 줄 단위로 구분된 팩 인덱스 기본 이름의 집합만 포함하는 다중 팩 인덱스를 씁니다.

    `--refs-snapshot=<path>`

    :   `--bitmap`과 함께 사용하여, 다시 팩하기 전에 만든 "참조 스냅샷"이 담긴 파일을 선택적으로 지정합니다.

        참조 스냅샷은 참조의 끝에 해당하는 OID를 줄 단위로 구분하여 구성하며, 보통 새 팩을 생성하기 전에 `git repack`이 만듭니다. 줄은 선택적으로 `+` 문자로 시작하여 해당 OID에 대응하는 참조가 "선호"됨을 나타낼 수 있습니다([git-config(1)](git-config.md)의 `pack.preferBitmapTips` 참고).

        `<path>`로 지정한 파일은 읽을 수 있어야 하며 중복을 포함할 수 있습니다. (같은 OID가 두 번 이상 나오면, 그중 하나라도 특수 표시 `+`로 시작하는 경우 선호하는 것으로 표시됩니다.)

    `--incremental`

    :   기존 MIDX 레이어에 없는 객체와 팩만 포함하는 증분 MIDX 파일을 씁니다. 필요하면 증분이 아닌 MIDX를 증분 MIDX로 마이그레이션합니다.

    `--[no-]write-chain-file`

    :   `--incremental`과 함께 사용하면 새 MIDX 레이어를 쓰되 multi-pack-index-chain 파일은 갱신하지 않습니다. 새 레이어의 체크섬이 표준 출력에 출력되므로 호출자가 직접 체인을 조립하고 쓸 수 있습니다. `--incremental`이 필요합니다.

    `--base=<checksum>`

    :   새 증분 레이어를 쓸 때 기준으로 사용할 기존 MIDX 레이어의 체크섬을 지정합니다. 특수 값 `none`은 새 레이어에 기준이 없어야 함을(즉, 루트 레이어가 됨을) 나타냅니다. `--no-write-chain-file`이 필요합니다.

compact

:   `<from>`에서 `<to>`까지의 범위에 있는 객체와 팩만 포함하는 새 MIDX 레이어를 씁니다. 두 인수 모두 MIDX 체인에 있는 기존 레이어의 체크섬입니다.

    `--incremental`

    :   독립형 MIDX를 쓰는 대신 결과를 MIDX 체인에 씁니다.

    `--[no-]bitmap`

    :   다중 팩 비트맵을 쓸지 여부를 제어합니다.

    `--[no-]write-chain-file`

    :   `--incremental`과 함께 사용하면 새로 압축된 MIDX 레이어를 쓰되 multi-pack-index-chain 파일은 갱신하지 않습니다. 새 레이어의 체크섬은 표준 출력에 출력됩니다. `--incremental`이 필요합니다.

    `--base=<checksum>`

    :   `<from>`의 바로 위 부모를 사용하는 대신, 압축된 결과의 기준으로 사용할 기존 MIDX 레이어의 체크섬을 지정합니다. 특수 값 `none`은 결과에 기준이 없어야 함을 나타냅니다.

    compact 명령을 사용하려면 v2.54 이전 버전의 Git에서 읽을 수 없는 버전 2 midx를 써야 합니다.

verify

:   MIDX 파일의 내용을 확인합니다.

expire

:   MIDX 파일이 추적하지만 MIDX가 참조하는 객체가 없는 팩 파일을 삭제합니다(`.keep` 팩과 cruft 팩은 제외). 그런 다음 이러한 팩 파일에 대한 참조를 모두 제거하도록 MIDX 파일을 다시 씁니다.

    !!! note "Note"

        이 모드는 증분 MIDX 파일과 함께 사용할 수 없습니다.

repack

:   다중 팩 인덱스가 참조하는 작은 팩 파일에 있는 객체를 포함하는 새 팩 파일을 만듭니다. `--batch-size=<size>` 인수로 지정한 크기가 0이면 다중 팩 인덱스가 참조하는 모든 객체를 포함하는 팩을 만듭니다. 묶음 크기가 0이 아니면 가장 오래된 팩부터 최신 팩 순으로 살펴보며 팩 파일을 선택합니다. 이때 팩에서 다중 팩 인덱스가 참조하는 객체의 수를 세어 팩의 전체 객체 수로 나누고 팩 크기를 곱하여 "예상 크기"를 계산합니다. 선택한 팩 집합의 총 예상 크기가 묶음 크기 이상이 되거나 모든 팩 파일을 고려할 때까지 예상 크기가 묶음 크기보다 작은 팩을 선택합니다. 팩 파일이 하나만 선택되면 아무 작업도 하지 않습니다. 새 팩 파일이 만들어지면 새 팩 파일을 참조하도록 다중 팩 인덱스를 다시 씁니다. 이후 *git multi-pack-index expire*를 실행하면 이 묶음에 속했던 팩 파일을 삭제합니다.

    `repack.packKeptObjects`가 `false`이면 연관된 `.keep` 파일이 있는 팩 파일은 다시 팩할 묶음에 선택되지 않습니다.

    !!! note "Note"

        이 모드는 증분 MIDX 파일과 함께 사용할 수 없습니다.

## 예제

- 현재 `.git` 디렉터리에 있는 팩 파일의 MIDX 파일을 씁니다.

    ```text
    $ git multi-pack-index write
    ```

- 현재 `.git` 디렉터리에 있는 팩 파일의 MIDX 파일을 대응하는 비트맵과 함께 씁니다.

    ```text
    $ git multi-pack-index write --preferred-pack=<pack> --bitmap
    ```

- alternate 객체 저장소에 있는 팩 파일의 MIDX 파일을 씁니다.

    ```text
    $ git multi-pack-index --object-dir <alt> write
    ```

- 현재 `.git` 디렉터리에 있는 팩 파일의 MIDX 파일을 확인합니다.

    ```text
    $ git multi-pack-index verify
    ```

## 함께 보기

다중 팩 인덱스 기능과 그 파일 형식에 대한 자세한 내용은 [다중 팩 인덱스 설계 문서](https://github.com/git/git/blob/v2.98.0/Documentation/technical/multi-pack-index.adoc)와 [gitformat-pack(5)](gitformat-pack.md)를 참고하세요.

## GIT

[git(1)](git.md) 모음의 일부입니다.

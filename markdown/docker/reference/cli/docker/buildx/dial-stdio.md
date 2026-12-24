<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/dial-stdio/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx dial-stdio

| 설명 | 현재 표준 입출력 스트림을 빌더 인스턴스로 프록시 |
| - | - |
| **사용법** | `docker buildx dial-stdio` |

## 설명

dial-stdio는 명령의 표준 입력 및 표준 출력 스트림을 사용하여 구성된 빌더 인스턴스로 프록시합니다. 사람이 직접 사용하기 위한 것이 아니라, BuildKit API를 통해 빌더 인스턴스와 상호 작용하려는 다른 도구가 사용하기 위한 것입니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--platform` |  | 대상 플랫폼: 노드 선택에 사용됨 |
| `--progress` | `none` | 진행 상황 출력 유형 설정(`auto`, `plain`, `rawjson`, `tty`). 컨테이너 출력을 표시하려면 plain 사용 |

## 예제

다음은 dial-stdio 명령을 사용하여 buildkit 클라이언트를 연결하는 go 프로그램 예제입니다. 이는 예시용일 뿐이며 프로덕션 용도에는 적합하지 않을 수 있습니다.

```go
client.New(ctx, "", client.WithContextDialer(func(context.Context, string) (net.Conn, error) {
    c1, c2 := net.Pipe()
    cmd := exec.Command("docker", "buildx", "dial-stdio")
    cmd.Stdin = c1
    cmd.Stdout = c1

    if err := cmd.Start(); err != nil {
        c1.Close()
        c2.Close()
        return nil, err
    }

    go func() {
        cmd.Wait()
        c2.Close()
    }()

    return c2
}))
```

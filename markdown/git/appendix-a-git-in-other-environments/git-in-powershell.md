<!-- 원문: https://git-scm.com/book/en/v2/Appendix-A%3A-Git-in-Other-Environments-Git-in-PowerShell | Git (Pro Git) 2판 | 라이선스: CC BY-NC-SA 3.0 | 번역 상태: 완료 -->

# PowerShell

Windows의 표준 CLI 터미널인 `cmd.exe` 는 Git을 사용하기에 별로 좋지 않다. PowerShell을 쓸 줄 안다면 PowerShell을 사용하는 것이 낫다.
Linux나 macOS에서 PowerShell Core를 사용한다면 이어지는 내용을 동일하게 적용해볼 수 있다.
posh-git(<https://github.com/dahlbyk/posh-git>) 이라는 프로젝트가 있어서 Tab 자동완성과 저장소 상태를 보여주는 프롬프트도 사용할 수 있다.

![Posh-git을 사용 중인 Powershell.](../../../git/images/posh-git.png.webp)

그림 186. Posh-git을 사용 중인 Powershell.

## 설치

### 필요한 것 (Windows 해당)

컴퓨터에서 PowerShell 스크립트를 실행하려면 먼저 로컬 `ExecutionPolicy` 를 `RemoteSigned` 로 설정해야 한다(기본적으로 `Undefined` 와 `Restricted` 가 아닌 것이면 된다).
`RemoteSigned` 대신 `AllSigned` 를 선택하면 (직접 작성한) 로컬 스크립트도 디지털 서명이 있어야 실행할 수 있다.
`RemoteSigned` 에서는 `ZoneIdentifier` 가 `Internet` 으로 설정된(웹에서 내려받은) 스크립트에만 서명이 필요하고 나머지에는 필요하지 않다.
관리자이고 그 컴퓨터의 모든 사용자에 대해 설정하려면 `-Scope LocalMachine` 을 사용한다.
관리자 권한이 없는 일반 사용자라면 `-Scope CurrentUser` 를 사용하여 자신에 대해서만 설정할 수 있다.

PowerShell Scope에 대한 자세한 내용: <https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_scopes>.

PowerShell ExecutionPolicy에 대한 자세한 내용: <https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.security/set-executionpolicy>.

모든 사용자에 대해 `ExecutionPolicy` 값을 `RemoteSigned` 로 설정하려면 아래 명령을 사용한다.

```
> Set-ExecutionPolicy -Scope LocalMachine -ExecutionPolicy RemoteSigned -Force
```

### PowerShell 갤러리로 설치

PowerShell 버전 5 이상을 사용하거나 PowerShell 4를 PackageManagement 모듈(Cmdlets)을 설치해서 사용한다면 패키지 관리자를 통해서 Posh-Git을 설치할 수 있다.

자세한 요구사항은 <https://learn.microsoft.com/en-us/powershell/scripting/gallery/overview> 에서 확인할 수 있다.

```
> Install-Module posh-git -Scope CurrentUser -Force
> Install-Module posh-git -Scope CurrentUser -AllowPrerelease -Force # Newer beta version with PowerShell Core support
```

모든 사용자에 대해 posh-git을 설치하려면 대신 `-Scope AllUsers` 를 사용하고 관리자 권한으로 실행한 PowerShell 콘솔에서 명령을 실행한다.
두 번째 명령이 `Module 'PowerShellGet' was not installed by using Install-Module` 같은 오류로 실패하면 먼저 다른 명령을 실행해야 한다.

```
> Install-Module PowerShellGet -Force -SkipPublisherCheck
```

이 명령을 실행한 후에 앞서 실패한 명령을 다시 실행해본다.
이 오류는 Windows Powershell에 이미 포함되어 배포한 모듈의 인증서가 일치하지 않기 때문이다.

### PowerShell 프롬프트에 Git 정보 표시

프롬프트에 Git 정보를 포함하려면 posh-git 모듈을 임포트해야 한다.
PowerShell을 시작할 때마다 posh-git을 임포트하려면 `Add-PoshGitToProfile` 명령을 실행한다. 이 명령은 `$profile` 스크립트에 임포트 문을 추가한다.
이 스크립트는 새 PowerShell 콘솔을 열 때마다 실행된다.
`$profile` 스크립트가 여러 개 있다는 점을 기억하자.
예를 들어 콘솔용 스크립트와 ISE용 스크립트가 따로 있다.

```
> Import-Module posh-git
> Add-PoshGitToProfile -AllHosts
```

### 소스로 설치

<https://github.com/dahlbyk/posh-git/releases> 에서 posh-git 릴리즈를 내려받아 압축을 푼다.
그런 다음 `posh-git.psd1` 파일의 전체 경로를 사용하여 모듈을 임포트한다.

```
> Import-Module <path-to-uncompress-folder>\src\posh-git.psd1
> Add-PoshGitToProfile -AllHosts
```

이렇게 `profile.ps1` 파일에 추가한 `posh-git` 은 PowerShell을 새로 열 때 부터 적용된다.

프롬프트에 표시되는 Git 상태 요약 정보에 대한 설명은 <https://github.com/dahlbyk/posh-git/blob/master/README.md#git-status-summary-information> 를 참고하자.
posh-git 프롬프트를 사용자 정의하는 방법에 대한 자세한 내용은 <https://github.com/dahlbyk/posh-git/blob/master/README.md#customization-variables> 를 참고하자.

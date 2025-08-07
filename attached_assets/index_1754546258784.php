<!DOCTYPE html>
<html lang="pt-br">
<head>
  <meta charset="UTF-8">
  <title>Admin - Criar Usuário</title>
</head>
<body>
  <h2>Criar Novo Usuário</h2>
  <form action="criar_usuario.php" method="POST" enctype="multipart/form-data">
    <label>Nome Completo:</label><br>
    <input type="text" name="nome" maxlength="100" required><br><br>

    <label>CPF (somente números):</label><br>
    <input type="text" name="cpf" maxlength="11" required><br><br>

    <label>Senha (6 dígitos):</label><br>
    <input type="password" name="senha" maxlength="6" required><br><br>

    <label>RG (somente números):</label><br>
    <input type="text" name="rg" maxlength="15" required><br><br>

    <label>Data de Nascimento:</label><br>
    <input type="date" name="data_nasc" required><br><br>

    <label>Faculdade:</label><br>
    <input type="text" name="faculdade" maxlength="255" required><br><br>

    <label>Graduação:</label><br>
    <input type="text" name="graduacao" maxlength="255" required><br><br>

    <label>Imagem de Perfil (PNG):</label><br>
    <input type="file" name="perfil_imagem" accept="image/png" required><br><br>

    <input type="submit" value="Criar Usuário">
  </form>
</body>
</html>

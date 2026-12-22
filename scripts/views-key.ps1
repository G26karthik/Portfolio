# The window behind "npm run views:key". Gives the password to views-key.mjs as base64, or exits with 1 on Cancel.
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
[Windows.Forms.Application]::EnableVisualStyles()

$form = New-Object Windows.Forms.Form -Property @{
  Text = 'Visitor page password'; ClientSize = '440,226'; StartPosition = 'CenterScreen'; TopMost = $true
  FormBorderStyle = 'FixedDialog'; MaximizeBox = $false; MinimizeBox = $false
  BackColor = 'White'; Font = New-Object Drawing.Font 'Segoe UI', 10
}
$title = New-Object Windows.Forms.Label -Property @{ Text = 'Choose the password for your visitor page'; Location = '20,18'; Size = '400,26'; Font = New-Object Drawing.Font 'Segoe UI Semibold', 12 }
$note = New-Object Windows.Forms.Label -Property @{ Text = 'It goes straight to Cloudflare. It is not printed and not saved on this computer.'; Location = '20,48'; Size = '400,40' }
$box = New-Object Windows.Forms.TextBox -Property @{ Name = 'password'; AccessibleName = 'Password'; Location = '20,94'; Size = '400,28'; UseSystemPasswordChar = $true }
$show = New-Object Windows.Forms.CheckBox -Property @{ Text = 'Show what I type'; Location = '20,126'; Size = '200,26' }
$wrong = New-Object Windows.Forms.Label -Property @{ Location = '20,154'; Size = '400,22'; ForeColor = 'Firebrick' }
$save = New-Object Windows.Forms.Button -Property @{ Text = 'Save'; Location = '224,180'; Size = '94,32' }
$cancel = New-Object Windows.Forms.Button -Property @{ Text = 'Cancel'; Location = '326,180'; Size = '94,32'; DialogResult = 'Cancel' }

$show.Add_CheckedChanged({ $box.UseSystemPasswordChar = -not $show.Checked })
$save.Add_Click({
  if ($box.Text.Trim().Length -lt 4) { $wrong.Text = 'Use at least 4 characters. Longer is safer.'; [void]$box.Focus() }
  else { $form.DialogResult = 'OK' }
})
$form.AcceptButton = $save
$form.CancelButton = $cancel
$form.Controls.AddRange(@($title, $note, $box, $show, $wrong, $save, $cancel))
$form.Add_Shown({ $form.Activate(); [void]$box.Focus() })

if ($form.ShowDialog() -ne 'OK') { exit 1 }
[Console]::Out.Write([Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($box.Text.Trim())))

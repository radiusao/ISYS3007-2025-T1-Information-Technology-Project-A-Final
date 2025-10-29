/**
 * Navigation bar component that renders the main application navigation.
 * This component combines the logo and menu components to create a complete navbar layout.
 *
 * @author Radius (raditya_miardana)
 * @lastUpdate Moss (mossy-isme)
 */


import NavbarLogo from "./NavbarLogo";
import NavbarMenu from "./NavbarMenu";

function Navbar() {
  return (
    <>
      <NavbarLogo />
      <NavbarMenu />
    </>
  );
}
export default Navbar;

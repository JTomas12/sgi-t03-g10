/**
 * @file HomeMenu
 * @class HomeMenu
 * @extends SceneObject
 * @desc Representation of the home menu.
 */

import * as THREE from 'three';
import { SceneObject } from './SceneObject.js';

/**
 * @class
 * @classdesc HomeMenu
 */
class HomeMenu extends SceneObject {
    /**
     * Constructs a HomeMenu object.
     * @constructor
     * @param {String} name - Name of the object
     * @param {number} x - The x-coordinate of the display position.
     * @param {number} y - The y-coordinate of the display position.
     * @param {number} z - The z-coordinate of the display position.
     * @param {string} spritesheetPath - Path to the spritesheet texture.
     * @param {number} charSize - Size of each character on the spritesheet (in pixels).
     */
    constructor(name, x, y, z, spritesheetPath, charSize = 16, objectSelector) {
        super(name, x, y, z);

        this.playerName = "";
        this.selectedBalloon = null;
        this.selectedOpponentBalloon = null;
        this.startButtonEnabled = false;
        this.objectSelector = objectSelector;

        this.startGame=false;

        this.buildMenu();

    }

    /**
     * Builds the home menu.
     */
    buildMenu() {
        // Create the display plane
        const geometry = new THREE.PlaneGeometry(20, 15);
        const material = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.5,
        });
        const backgroundMesh = new THREE.Mesh(geometry, material);
        backgroundMesh.position.set(0, -1.5, -5
        );
        this.addSubObject(backgroundMesh);

        // Add text elements for the game's name and authors
        this.renderText("Game Name: Balloon Challenge FEUP", -1, 4);
        this.renderText("Authors: David Castro & Joao Teixeira", -1, 2);

        // Player name input
        this.renderText("Player Name:", -1, 0);
        this.playerNameDisplay = this.renderDynamicText("", 5, 0);

        // Selected balloon display
        this.renderText("Selected Balloon:", -1, -2);
        this.selectedBalloonDisplay = this.renderDynamicText("None", 6, -1.9);
        
        // Selected opponent balloon display
        this.renderText("Selected Opponent:", -1, -4);
        this.selectedOpponentDisplay = this.renderDynamicText("None", 7, -3.9);

        this.startGameText = this.renderDynamicText("Start Game", 5.2, -7);

        this.startButtonDisplay = this.renderButton("Start", 0, -5.5, () => {
            this.beginRaceSetup();
        });
        this.startGameText.onClick = () => this.beginRaceSetup();
    }

    beginRaceSetup() {
        if (!this.startButtonEnabled || this.startGame) return;
        this.startGame = true;
        this.startButtonDisplay.visible = false;
        this.startGameText.visible = false;
    }

    /**
     * Renders text using the spritesheet.
     * @param {string} text - Text to render.
     * @param {number} startX - X position of the first character.
     * @param {number} startY - Y position of the first character.
     */
    renderText(text, startX, startY) {
        const textSprite = new THREE.Sprite(
            new THREE.SpriteMaterial({ color: 0xffffff })
        );
        textSprite.scale.set(16, 5, 1);
        textSprite.position.set(startX, startY, 0);
        this.addSubObject(textSprite);
        this.updateText(textSprite, text);
    }

    /**
     * Renders a dynamic text display.
     * @param {string} text - Initial text to render.
     * @param {number} x - X-coordinate.
     * @param {number} y - Y-coordinate.
     * @returns {THREE.Sprite} - The text sprite object.
     */
    renderDynamicText(text, x, y) {
        const material = new THREE.SpriteMaterial({ color: 0xffffff });
        const sprite = new THREE.Sprite(material);
        sprite.scale.set(16, 5, 1);
        sprite.position.set(x, y, 0);
        this.addSubObject(sprite);
        this.updateText(sprite, text);
        return sprite;
    }

    /**
     * Renders a button.
     * @param {string} label - Button label.
     * @param {number} x - X-coordinate.
     * @param {number} y - Y-coordinate.
     * @param {function} onClick - Function to call on click.
     * @returns {THREE.Mesh} - The button mesh object.
     */
    renderButton(label, x, y, onClick) {
        const geometry = new THREE.BoxGeometry(5, 2, 0.1);
        const material = new THREE.MeshBasicMaterial({ color: 0x8BC34A });
        const buttonMesh = new THREE.Mesh(geometry, material);
        buttonMesh.position.set(x, y, -1);
        this.addSubObject(buttonMesh);

        buttonMesh.onClick = onClick; // Attach click event
        return buttonMesh;
    }

    /**
     * Updates a text sprite's content.
     * @param {THREE.Sprite} sprite - The text sprite.
     * @param {string} text - New text content.
     */
    updateText(sprite, text) {
        sprite.material.map = new THREE.CanvasTexture(
            this.createTextCanvas(text)
        );
        sprite.material.needsUpdate = true;
    }

    /**
     * Creates a canvas for rendering text.
     * @param {string} text - Text content.
     * @returns {HTMLCanvasElement} - The canvas element.
     */
    createTextCanvas(text) {
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        canvas.width = 1024;
        canvas.height = 256;

        context.fillStyle = "red";
        context.font = "50px Verdana";
        context.fillText(text, 30, 50, 5000);

        return canvas;
    }

    /**
     * Updates the menu when player or balloon selections change.
     */
    updateMenu() {
        this.updateText(
            this.playerNameDisplay,
            this.playerName || "Enter Name"
        );
        this.updateText(
            this.selectedBalloonDisplay,
            this.selectedBalloon || "None"
        );
        this.updateText(
            this.selectedOpponentDisplay,
            this.selectedOpponentBalloon || "None"
        );

        // Enable/disable start button based on input completeness
        this.startButtonEnabled = Boolean(this.playerName);
        this.startButtonDisplay.material.color.set(
            this.startButtonEnabled ? 0xA5D6A7 : 0x8BC34A
        );
    }

    /**
    * Handles keyboard input to update the player name.
    * @param {KeyboardEvent} event - The keyboard event.
    */
    handleNameInput(event) {
        if(this.startGame) return;
        const validKey = /^[a-zA-Z0-9]$/.test(event.key);
        if (validKey && this.playerName.length < 12) { // Limit to 12 characters
            this.playerName += event.key;
        } else if (event.key === "Backspace" && this.playerName.length > 0) {
            this.playerName = this.playerName.slice(0, -1);
        } else if (event.key === "Enter") {
            this.beginRaceSetup();

        }

        // Update the menu display
        this.updateMenu();
    }

    /**
    * Shows the winner details on the home menu.
    * @param {string} winnerName - The name of the winner.
    * @param {string} time - The total time taken by the winner.
    */
    showWinnerDetails(winnerName, time) {
        this.winner = this.renderDynamicText(`Winner: ${winnerName}`, -1, -5.8);
        this.winnerTime = this.renderDynamicText(`Time: ${time}`, -1, -7.5);
        this.startGame = false; 
        this.startButtonEnabled = false; 
    }
    /**
    * Resets the menu to its initial state.
    */
    resetMenu() {
        this.playerName = "";
        this.selectedBalloon = null;
        this.selectedOpponentBalloon = null;
        this.startButtonEnabled = false;
        this.startGame = false;

        this.updateText(this.playerNameDisplay, "Enter Name");
        this.updateText(this.selectedBalloonDisplay, "None");
        this.updateText(this.selectedOpponentDisplay, "None");

        this.startButtonDisplay.visible = true;
        this.startButtonDisplay.material.color.set(0x8BC34A);
        this.startGameText.visible = true;

        // Remove winner details if they exist
        if (this.winner) {
            this.winner.visible = false;
        }
        if (this.winnerTime) {
            this.winnerTime.visible = false;
        }
    }



    
}

export { HomeMenu };
